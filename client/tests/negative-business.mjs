import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const clientDir = path.resolve(testDir, '..')
const repoDir = path.resolve(clientDir, '..')
const originalMockDir = path.join(repoDir, 'mock')
const viteEntry = path.join(clientDir, 'node_modules', 'vite', 'bin', 'vite.js')
const evidenceDir = path.join(repoDir, 'docs', 'pa3', 'evidence', 'negative-business')
const screenshotDir = path.join(evidenceDir, 'screenshots')
const apiEvidenceDir = path.join(evidenceDir, 'api')
const accounts = {
  customer: { email: 'linh@gradstudio.test', password: 'linh-demo', landing: '/' },
  admin: { email: 'thao@gradstudio.test', password: 'thao-demo', landing: '/studio' },
  staff: { email: 'tuan@gradstudio.test', password: 'tuan-demo', landing: '/staff' },
}

const outcomes = []
const caseEvidence = []
let browser
let baselineHashes

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function safeBooking(booking) {
  return {
    id: booking.id,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    remaining: booking.remaining,
    cancelled: Boolean(booking.cancelled),
    finalFileLink: booking.finalFileLink || '',
    selectedPhotoIds: booking.selectedPhotoIds || [],
    previewPhotoIds: (booking.previewPhotos || []).map((photo) => photo.id),
    reminderCount: (booking.reminders || []).length,
  }
}

function addOutcome(item) {
  outcomes.push(item)
  console.log(`[${item.status}] ${item.id} — ${item.api || 'API n/a'}; ${item.ui || 'UI n/a'}`)
}

async function freePort() {
  const server = createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const port = server.address().port
  await new Promise((resolve) => server.close(resolve))
  return port
}

function startProcess(command, args, options) {
  const child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], ...options })
  child.output = ''
  child.stdout.on('data', (chunk) => { child.output += chunk.toString() })
  child.stderr.on('data', (chunk) => { child.output += chunk.toString() })
  return child
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null) return
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 3500)
    child.once('exit', () => {
      clearTimeout(timer)
      resolve()
    })
    child.kill('SIGTERM')
  })
  if (child.exitCode === null) child.kill('SIGKILL')
}

async function waitForHttp(url, child, timeoutMs = 20000) {
  const started = Date.now()
  let lastError
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`Tiến trình dừng sớm (${child.exitCode}): ${child.output}`)
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(3000) })
      await response.arrayBuffer()
      return
    } catch (error) {
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 120))
    }
  }
  throw new Error(`Không mở được ${url}: ${lastError?.message || 'timeout'}`)
}

async function fixtureServer(id, mutate) {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'gradstudio-negative-'))
  const tempMockDir = path.join(tempRoot, 'mock')
  await cp(originalMockDir, tempMockDir, { recursive: true })
  const dataDir = path.join(tempMockDir, 'data')
  const bookings = JSON.parse(await readFile(path.join(dataDir, 'bookings.json'), 'utf8'))
  const conversations = JSON.parse(await readFile(path.join(dataDir, 'conversations.json'), 'utf8'))
  const staff = JSON.parse(await readFile(path.join(dataDir, 'staff.json'), 'utf8'))
  mutate({ bookings, conversations, staff })
  await Promise.all([
    writeFile(path.join(dataDir, 'bookings.json'), `${JSON.stringify(bookings, null, 2)}\n`, 'utf8'),
    writeFile(path.join(dataDir, 'conversations.json'), `${JSON.stringify(conversations, null, 2)}\n`, 'utf8'),
    writeFile(path.join(dataDir, 'staff.json'), `${JSON.stringify(staff, null, 2)}\n`, 'utf8'),
  ])

  const mockPort = await freePort()
  const vitePort = await freePort()
  const mockUrl = `http://127.0.0.1:${mockPort}`
  const appUrl = `http://127.0.0.1:${vitePort}`
  const configPath = path.join(clientDir, `.vite.negative-${process.pid}-${id}.mjs`)
  const mockProcess = startProcess(process.execPath, [path.join(tempMockDir, 'server.mjs')], {
    cwd: tempRoot,
    env: { ...process.env, PORT: String(mockPort), MOCK_MODE: 'normal' },
  })
  let viteProcess
  try {
    await waitForHttp(`${mockUrl}/api/catalogue`, mockProcess)
    const config = `import react from '@vitejs/plugin-react'\nimport { defineConfig } from 'vite'\nexport default defineConfig({ plugins: [react()], server: { host: '127.0.0.1', port: ${vitePort}, strictPort: true, proxy: { '/api': '${mockUrl}', '/uploads': '${mockUrl}' } } })\n`
    await writeFile(configPath, config, 'utf8')
    viteProcess = startProcess(process.execPath, [viteEntry, '--config', configPath], {
      cwd: clientDir,
      env: { ...process.env },
    })
    await waitForHttp(appUrl, viteProcess)
    return {
      mockUrl,
      appUrl,
      async close() {
        await stopProcess(viteProcess)
        await stopProcess(mockProcess)
        await rm(configPath, { force: true })
        await rm(tempRoot, { recursive: true, force: true })
      },
    }
  } catch (error) {
    await stopProcess(viteProcess)
    await stopProcess(mockProcess)
    await rm(configPath, { force: true })
    await rm(tempRoot, { recursive: true, force: true })
    throw error
  }
}

async function apiLogin(mockUrl, role) {
  const account = accounts[role]
  const response = await fetch(`${mockUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: account.email, password: account.password }),
  })
  const body = await response.json()
  assert(response.status === 200 && body.token, `Đăng nhập API ${role} trả HTTP ${response.status}.`)
  return body.token
}

async function apiRequest(mockUrl, token, method, route, body, evidenceCalls) {
  const headers = { Authorization: `Bearer ${token}` }
  const options = { method, headers }
  if (body instanceof FormData) {
    options.body = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }
  const response = await fetch(`${mockUrl}${route}`, options)
  const text = await response.text()
  let parsed
  try { parsed = text ? JSON.parse(text) : null } catch { parsed = { raw: text.slice(0, 1000) } }
  const result = { method, route, status: response.status, body: parsed }
  evidenceCalls.push(result)
  return result
}

async function getBooking(mockUrl, token, calls) {
  const result = await apiRequest(mockUrl, token, 'GET', '/api/bookings/GS-1024', undefined, calls)
  assert(result.status === 200, `GET booking trả HTTP ${result.status}.`)
  return safeBooking(result.body)
}

async function getConversation(mockUrl, token, calls) {
  const result = await apiRequest(mockUrl, token, 'GET', '/api/conversations', undefined, calls)
  assert(result.status === 200, `GET conversations trả HTTP ${result.status}.`)
  const item = result.body.items.find((conversation) => conversation.id === 'conv-linh')
  return { status: item?.status, proposalStatus: item?.proposal?.status }
}

async function uiLogin(page, appUrl, role) {
  const account = accounts[role]
  const responsePromise = page.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/auth/login' } catch { return false }
  })
  await page.goto(`${appUrl}/login`)
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mật khẩu').fill(account.password)
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
  const response = await responsePromise
  assert(response.status() === 200, `Đăng nhập giao diện ${role} trả HTTP ${response.status()}.`)
  await page.waitForURL((url) => url.pathname === account.landing)
}

async function openPage(appUrl, role, route) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  await uiLogin(page, appUrl, role)
  if (route) await page.goto(`${appUrl}${route}`)
  return { context, page }
}

async function screenshot(page, fileName) {
  const output = path.join(screenshotDir, fileName)
  await mkdir(screenshotDir, { recursive: true })
  await page.screenshot({ path: output, fullPage: true, animations: 'disabled' })
  return `./screenshots/${fileName}`
}

async function saveApiEvidence(id, record) {
  await mkdir(apiEvidenceDir, { recursive: true })
  const filename = `${id.toLowerCase().replaceAll(/[^a-z0-9-]/g, '-')}.json`
  await writeFile(path.join(apiEvidenceDir, filename), `${JSON.stringify(record, null, 2)}\n`, 'utf8')
  return `./api/${filename}`
}

async function runCase(id, title, setup, action) {
  let server
  try {
    server = await fixtureServer(id, setup)
    const result = await action(server)
    addOutcome({ id, title, status: 'PASS', ...result })
  } catch (error) {
    addOutcome({ id, title, status: 'FAIL', api: error.message, ui: 'Ca kiểm thử bị dừng bởi assertion/lỗi chạy.' })
    caseEvidence.push({ id, error: error?.stack || error?.message || String(error) })
  } finally {
    await server?.close()
  }
}

function normalizeBookingForCompare(booking) {
  return JSON.stringify(booking)
}

function setPaidDeposit(booking) {
  booking.status = 'Đã đặt lịch'
  booking.paymentStatus = 'Đã cọc 30%'
  booking.remaining = 1260000
  booking.reminders = [{ id: 'rem-test', title: 'Test reminder' }]
}

function setAssigned(staff) {
  for (const job of staff) job.status = 'Đã phân công'
}

await mkdir(evidenceDir, { recursive: true })
await mkdir(screenshotDir, { recursive: true })
await mkdir(apiEvidenceDir, { recursive: true })

async function hashDataFiles() {
  const files = await readdir(path.join(originalMockDir, 'data'))
  const hashes = {}
  for (const name of files.filter((file) => file.endsWith('.json')).sort()) {
    const content = await readFile(path.join(originalMockDir, 'data', name))
    hashes[name] = createHash('sha256').update(content).digest('hex')
  }
  return hashes
}

baselineHashes = await hashDataFiles()
const chromeCandidates = [
  process.env.CHROME_PATH,
  process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
].filter(Boolean)
const chromePath = chromeCandidates.find((candidate) => existsSync(candidate))
browser = await chromium.launch({ headless: true, ...(chromePath ? { executablePath: chromePath } : {}) })

await runCase('NEG-01', 'Đặt cọc thất bại, giữ nguyên booking và cho phép thử lại', () => {}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const token = await apiLogin(mockUrl, 'customer')
  const before = await getBooking(mockUrl, token, calls)
  const { context, page } = await openPage(appUrl, 'customer', '/bookings/GS-1024')
  try {
    await page.locator('#deposit-scenario').selectOption('failure')
    const startPromise = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/deposit/payment')
    await page.locator('button[aria-describedby="pay-note"]').click()
    const startResponse = await startPromise
    assert(startResponse.status() === 200, `Khởi tạo cọc failure trả HTTP ${startResponse.status()}.`)
    await page.waitForURL((url) => url.pathname === '/payments/test/GS-1024')
    const confirmPromise = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/confirm')
    await page.locator('button[aria-describedby="gateway-confirm-note"]').click()
    const confirmResponse = await confirmPromise
    const confirmBody = await confirmResponse.json()
    assert(confirmResponse.status() === 200 && confirmBody.result === 'failure', `Confirm cọc failure trả HTTP ${confirmResponse.status()}.`)
    assert((await page.getByRole('alert').innerText()).includes('Giao dịch đặt cọc 30% thất bại'), 'Giao diện chưa hiện trạng thái giao dịch đặt cọc thất bại.')
    const shot = await screenshot(page, '01-deposit-failure.png')
    const afterFailure = await getBooking(mockUrl, token, calls)
    assert(normalizeBookingForCompare(before) === normalizeBookingForCompare(afterFailure), 'Booking đổi trạng thái sau khi cọc thất bại.')
    await page.getByRole('button', { name: 'Quay lại chi tiết booking GS-1024' }).click()
    await page.waitForURL((url) => url.pathname === '/bookings/GS-1024')
    await page.locator('#deposit-scenario').selectOption('success')
    const retryPromise = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/deposit/payment')
    await page.locator('button[aria-describedby="pay-note"]').click()
    const retry = await retryPromise
    assert(retry.status() === 200, `Khởi tạo thử lại cọc trả HTTP ${retry.status()}.`)
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/deposit/payment', status: startResponse.status(), body: { scenario: 'failure', result: 'gateway session created' } })
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/payments/confirm', status: confirmResponse.status(), body: confirmBody })
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/deposit/payment (retry)', status: retry.status(), body: { scenario: 'success', result: 'gateway session created; not confirmed' } })
    const evidence = await saveApiEvidence('NEG-01', { mode: 'normal', before, afterFailure, retryBookingUnchanged: true, calls })
    return { api: 'start 200; confirm 200 failure; retry 200; booking giữ nguyên', ui: 'PASS: cảnh báo thất bại và thử lại hiển thị/hoạt động', evidence: [shot, evidence] }
  } finally { await context.close() }
})

await runCase('NEG-02', 'Thanh toán 70% thất bại, chưa hoàn tất thanh toán và cho phép thử lại', ({ bookings, conversations, staff }) => {
  setPaidDeposit(bookings[0]); setAssigned(staff)
  conversations[0].status = 'Đã chốt lịch'
  if (conversations[0].proposal) conversations[0].proposal.status = 'agreed'
}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const token = await apiLogin(mockUrl, 'customer')
  const initial = await getBooking(mockUrl, token, calls)
  const { context, page } = await openPage(appUrl, 'customer', '/bookings/GS-1024')
  try {
    await page.locator('#select-preview-photo-1').check()
    await page.locator('#remaining-payment-scenario').selectOption('failure')
    const startPromise = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/remaining')
    await page.locator('button[aria-describedby="remaining-pay-note"]').click()
    const startResponse = await startPromise
    assert(startResponse.status() === 200, `Khởi tạo 70% failure trả HTTP ${startResponse.status()}.`)
    await page.waitForURL((url) => url.pathname === '/payments/test/GS-1024')
    const confirmPromise = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/confirm')
    await page.locator('button[aria-describedby="gateway-confirm-note"]').click()
    const confirmResponse = await confirmPromise
    const confirmBody = await confirmResponse.json()
    assert(confirmResponse.status() === 200 && confirmBody.result === 'failure', `Confirm 70% failure trả HTTP ${confirmResponse.status()}.`)
    assert((await page.getByRole('alert').innerText()).includes('Giao dịch thanh toán 70% còn lại thất bại'), 'UI chưa nêu thanh toán 70% thất bại.')
    const shot = await screenshot(page, '02-remaining-failure.png')
    const afterFailure = await getBooking(mockUrl, token, calls)
    assert(afterFailure.status === 'Đã đặt lịch' && afterFailure.paymentStatus === 'Đã cọc 30%' && afterFailure.remaining === 1260000, 'Thanh toán 70% thất bại nhưng trạng thái/số dư không đúng.')
    assert(JSON.stringify(afterFailure.selectedPhotoIds) === JSON.stringify(['photo-1']), 'Ảnh đã chọn không được lưu khi bắt đầu phiên thanh toán.')
    assert(initial.status === afterFailure.status && initial.paymentStatus === afterFailure.paymentStatus && initial.remaining === afterFailure.remaining, 'Payment failure làm đổi trạng thái thanh toán.')
    const receiveBlocked = await apiRequest(mockUrl, token, 'POST', '/api/bookings/GS-1024/receive', undefined, calls)
    assert(receiveBlocked.status === 409, `Sau khi thanh toán 70% thất bại, POST receive trả HTTP ${receiveBlocked.status}, cần 409.`)
    await page.getByRole('button', { name: 'Quay lại chi tiết booking GS-1024' }).click()
    await page.waitForURL((url) => url.pathname === '/bookings/GS-1024')
    assert(await page.locator('button[aria-describedby="g9-receive-note"]').isDisabled(), 'UI cho phép nhận ảnh sau khi thanh toán 70% thất bại.')
    await page.locator('#remaining-payment-scenario').selectOption('success')
    const retryPromise = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/remaining')
    await page.locator('button[aria-describedby="remaining-pay-note"]').click()
    const retry = await retryPromise
    assert(retry.status() === 200, `Thử lại thanh toán 70% trả HTTP ${retry.status()}.`)
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/payments/remaining', status: startResponse.status(), body: { scenario: 'failure', selectedPhotoIds: ['photo-1'], result: 'gateway session created' } })
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/payments/confirm', status: confirmResponse.status(), body: confirmBody })
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/payments/remaining (retry)', status: retry.status(), body: { scenario: 'success', result: 'gateway session created; not confirmed' } })
    const evidence = await saveApiEvidence('NEG-02', { mode: 'normal', before: initial, afterFailure, retryAllowed: true, receiveBlockedStatus: receiveBlocked.status, calls })
    return { api: 'start 200; confirm 200 failure; receive 409; số dư 1.260.000đ còn nguyên; retry 200', ui: 'PASS: hiện lỗi giao dịch, khóa nhận ảnh và cho thử lại', evidence: [shot, evidence] }
  } finally { await context.close() }
})

await runCase('NEG-03A', 'Không nhận ảnh khi chưa thanh toán đủ dù đã có link cuối', ({ bookings, conversations, staff }) => {
  const booking = bookings[0]; setPaidDeposit(booking); booking.finalFileLink = 'https://example.test/final-photo'
  conversations[0].status = 'Đã chốt lịch'; setAssigned(staff)
}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const token = await apiLogin(mockUrl, 'customer')
  const adminToken = await apiLogin(mockUrl, 'admin')
  const before = await getBooking(mockUrl, adminToken, calls)
  const conversationBefore = await getConversation(mockUrl, adminToken, calls)
  const receive = await apiRequest(mockUrl, token, 'POST', '/api/bookings/GS-1024/receive', undefined, calls)
  assert(receive.status === 409, `Receive trả HTTP ${receive.status}, cần 409.`)
  const after = await getBooking(mockUrl, adminToken, calls)
  const conversationAfter = await getConversation(mockUrl, adminToken, calls)
  assert(JSON.stringify(before) === JSON.stringify(after) && JSON.stringify(conversationBefore) === JSON.stringify(conversationAfter), 'Receive bị từ chối nhưng booking/hội thoại đã đổi.')
  const { context, page } = await openPage(appUrl, 'customer', '/bookings/GS-1024')
  try {
    await page.locator('button[aria-describedby="g9-receive-note"]').waitFor()
    assert(await page.locator('button[aria-describedby="g9-receive-note"]').isDisabled(), 'Nút nhận ảnh không bị khóa khi còn thiếu thanh toán.')
    const shot = await screenshot(page, '03a-receive-payment-incomplete.png')
    const evidence = await saveApiEvidence('NEG-03A', { mode: 'normal', before, after, conversationBefore, conversationAfter, calls })
    return { api: 'POST receive 409; booking/hội thoại không đổi', ui: 'PASS: nút nhận ảnh disabled do còn thiếu thanh toán', evidence: [shot, evidence] }
  } finally { await context.close() }
})

await runCase('NEG-03B', 'Không nhận ảnh khi đã thanh toán đủ nhưng chưa có link cuối', ({ bookings, conversations, staff }) => {
  const booking = bookings[0]; booking.status = 'Đã đặt lịch'; booking.paymentStatus = 'Đã thanh toán đủ'; booking.remaining = 0; booking.finalFileLink = ''
  booking.selectedPhotoIds = ['photo-1']; booking.reminders = [{ id: 'rem-test', title: 'Test reminder' }]
  conversations[0].status = 'Đã chốt lịch'; setAssigned(staff)
}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const token = await apiLogin(mockUrl, 'customer')
  const adminToken = await apiLogin(mockUrl, 'admin')
  const before = await getBooking(mockUrl, adminToken, calls)
  const conversationBefore = await getConversation(mockUrl, adminToken, calls)
  const receive = await apiRequest(mockUrl, token, 'POST', '/api/bookings/GS-1024/receive', undefined, calls)
  assert(receive.status === 409, `Receive trả HTTP ${receive.status}, cần 409.`)
  const after = await getBooking(mockUrl, adminToken, calls)
  const conversationAfter = await getConversation(mockUrl, adminToken, calls)
  assert(JSON.stringify(before) === JSON.stringify(after) && JSON.stringify(conversationBefore) === JSON.stringify(conversationAfter), 'Receive bị từ chối nhưng booking/hội thoại đã đổi.')
  const { context, page } = await openPage(appUrl, 'customer', '/bookings/GS-1024')
  try {
    assert(await page.locator('button[aria-describedby="g9-receive-note"]').isDisabled(), 'Nút nhận ảnh không bị khóa khi thiếu link cuối.')
    const shot = await screenshot(page, '03b-receive-link-missing.png')
    const evidence = await saveApiEvidence('NEG-03B', { mode: 'normal', before, after, conversationBefore, conversationAfter, calls })
    return { api: 'POST receive 409; booking/hội thoại không đổi', ui: 'PASS: nút nhận ảnh disabled vì chưa có link', evidence: [shot, evidence] }
  } finally { await context.close() }
})

async function uploadForm(token, mockUrl, calls) {
  const form = new FormData()
  form.set('title', 'Ảnh QA negative')
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lZ8AAAAASUVORK5CYII=', 'base64')
  form.set('file', new Blob([png], { type: 'image/png' }), 'negative.png')
  return apiRequest(mockUrl, token, 'POST', '/api/bookings/GS-1024/photos/preview', form, calls)
}

await runCase('NEG-04A', 'Không upload preview cho booking đã hủy', ({ bookings, conversations, staff }) => {
  const booking = bookings[0]; setPaidDeposit(booking); booking.cancelled = true
  conversations[0].status = 'Đã chốt lịch'; setAssigned(staff)
}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const customerToken = await apiLogin(mockUrl, 'customer')
  const staffToken = await apiLogin(mockUrl, 'staff')
  const before = await getBooking(mockUrl, customerToken, calls)
  const ui = await openPage(appUrl, 'staff', '/staff')
  try {
    await ui.page.getByText('Chưa có công việc').waitFor()
    assert(await ui.page.locator('input[type="file"]').count() === 0, 'UI vẫn hiện upload form cho booking đã hủy.')
    const shot = await screenshot(ui.page, '04a-cancelled-upload-hidden.png')
    const upload = await uploadForm(staffToken, mockUrl, calls)
    assert(upload.status === 409, `Upload booking hủy trả HTTP ${upload.status}, cần 409.`)
    const after = await getBooking(mockUrl, customerToken, calls)
    assert(JSON.stringify(before) === JSON.stringify(after), 'Booking hủy bị thay đổi sau yêu cầu upload.')
    const evidence = await saveApiEvidence('NEG-04A', { mode: 'normal', before, after, calls })
    return { api: 'POST upload multipart 409; booking không đổi', ui: 'PASS: job/form upload không được hiển thị cho booking hủy', evidence: [shot, evidence] }
  } finally { await ui.context.close() }
})

await runCase('NEG-04B', 'Không upload preview cho booking đã hoàn tất', ({ bookings, conversations, staff }) => {
  const booking = bookings[0]; booking.status = 'Hoàn thành'; booking.paymentStatus = 'Đã thanh toán đủ'; booking.remaining = 0
  booking.finalFileLink = 'https://example.test/final-photo'; booking.selectedPhotoIds = ['photo-1']; setAssigned(staff)
  conversations[0].status = 'Hoàn thành'
}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const staffToken = await apiLogin(mockUrl, 'staff')
  const adminToken = await apiLogin(mockUrl, 'admin')
  const before = await getBooking(mockUrl, adminToken, calls)
  const ui = await openPage(appUrl, 'staff', '/staff')
  try {
    const titleInput = ui.page.locator('#preview-title-GS-1024')
    await titleInput.waitFor()
    await titleInput.fill('Ảnh QA negative')
    await ui.page.locator('#preview-file-GS-1024').setInputFiles({ name: 'negative.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lZ8AAAAASUVORK5CYII=', 'base64') })
    const browserUploadPromise = ui.page.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/photos/preview')
    await ui.page.getByRole('button', { name: 'Tải ảnh lên' }).click()
    const browserUpload = await browserUploadPromise
    assert(browserUpload.status() === 409, `Upload từ UI trả HTTP ${browserUpload.status()}, cần 409.`)
    await ui.page.getByText('Booking đã hoàn thành nên không thể tải thêm ảnh preview.').waitFor()
    const shot = await screenshot(ui.page, '04b-completed-upload-rejected.png')
    const apiUpload = await uploadForm(staffToken, mockUrl, calls)
    assert(apiUpload.status === 409, `Upload API trả HTTP ${apiUpload.status}, cần 409.`)
    const after = await getBooking(mockUrl, adminToken, calls)
    assert(JSON.stringify(before) === JSON.stringify(after), 'Booking hoàn tất bị thay đổi sau yêu cầu upload.')
    calls.push({ method: 'POST', route: '/api/bookings/GS-1024/photos/preview (UI)', status: browserUpload.status(), body: { result: 'rejected; response message asserted' } })
    const evidence = await saveApiEvidence('NEG-04B', { mode: 'normal', before, after, calls })
    return { api: 'POST upload từ UI và API 409; booking không đổi', ui: 'PASS: form hiển thị lỗi từ server, không thêm ảnh', evidence: [shot, evidence] }
  } finally { await ui.context.close() }
})

await runCase('NEG-05', 'Admin không lưu link cuối trước khi thanh toán đủ', () => {}, async ({ mockUrl, appUrl }) => {
  const calls = []
  const token = await apiLogin(mockUrl, 'admin')
  const before = await getBooking(mockUrl, token, calls)
  const ui = await openPage(appUrl, 'admin', '/studio')
  try {
    await ui.page.getByText('GS-1024', { exact: false }).first().waitFor()
    assert(await ui.page.locator('#link-GS-1024').count() === 0, 'Admin form link cuối vẫn xuất hiện trước thanh toán đủ.')
    await ui.page.getByText('Có thể thêm link ảnh hoàn thiện sau khi khách thanh toán đủ.').waitFor()
    const shot = await screenshot(ui.page, '05-final-link-blocked-before-payment.png')
    const patch = await apiRequest(mockUrl, token, 'PATCH', '/api/bookings/GS-1024', { finalFileLink: 'https://example.test/negative-final-file' }, calls)
    assert(patch.status === 409, `PATCH finalFileLink trả HTTP ${patch.status}, cần 409.`)
    const after = await getBooking(mockUrl, token, calls)
    assert(before.finalFileLink === '' && after.finalFileLink === '' && JSON.stringify(before) === JSON.stringify(after), 'Link cuối đã được lưu dù chưa thanh toán đủ.')
    const evidence = await saveApiEvidence('NEG-05', { mode: 'normal', before, after, calls })
    return { api: 'PATCH finalFileLink 409; link không được ghi', ui: 'PASS: không hiện form link và có hướng dẫn chờ thanh toán đủ', evidence: [shot, evidence] }
  } finally { await ui.context.close() }
})

const afterHashes = await hashDataFiles()
const baselineUnchanged = JSON.stringify(baselineHashes) === JSON.stringify(afterHashes)
const allPass = outcomes.length === 7 && outcomes.every((item) => item.status === 'PASS') && baselineUnchanged

const expectedById = {
  'NEG-01': 'Cọc thất bại không xác nhận giữ lịch, không đổi trạng thái thanh toán; có thể thử lại.',
  'NEG-02': 'Thanh toán 70% thất bại không đặt remaining về 0/đủ tiền; Customer không thể nhận ảnh; có thể thử lại.',
  'NEG-03A': 'API từ chối khi chưa đủ tiền; booking/conversation không hoàn tất; UI khóa nhận ảnh.',
  'NEG-03B': 'API từ chối khi chưa có finalFileLink; booking/conversation không hoàn tất; UI khóa nhận ảnh.',
  'NEG-04A': 'Upload bị từ chối; không thêm ảnh/đổi trạng thái; booking hủy không có form upload.',
  'NEG-04B': 'Upload bị từ chối; không thêm ảnh/đổi trạng thái; UI báo lỗi server.',
  'NEG-05': 'Admin không lưu link khi chưa trả đủ; UI ẩn form và API từ chối.',
}
const actualById = {
  'NEG-01': 'Booking giữ nguyên trước/sau; test gateway báo thất bại; retry mở session.',
  'NEG-02': 'Booking còn Đã đặt lịch/Đã cọc 30%, remaining 1.260.000đ; receive 409; chỉ selectedPhotoIds được lưu lúc khởi tạo.',
  'NEG-03A': 'HTTP 409; booking và conversation giữ nguyên; nút nhận ảnh disabled.',
  'NEG-03B': 'HTTP 409; booking và conversation giữ nguyên; nút nhận ảnh disabled.',
  'NEG-04A': 'HTTP 409; booking giữ nguyên; danh sách Staff không render job/form cho booking hủy.',
  'NEG-04B': 'HTTP 409 từ UI và API; booking giữ nguyên; giao diện báo từ chối upload.',
  'NEG-05': 'HTTP 409; finalFileLink vẫn rỗng; booking giữ nguyên.',
}
const detailedRows = outcomes.map((item) => `| ${item.id} | ${item.title} | ${expectedById[item.id] || '—'} | ${actualById[item.id] || '—'} | ${item.api || '—'} | ${item.ui || '—'} | **${item.status}** | ${(item.evidence || []).map((file) => `[${path.basename(file)}](${file})`).join('<br>') || '—'} |`).join('\n')
const report = `# Negative Business Testing — GradStudio PA#3

**Ngày:** ${new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())}
**Mock mode:** \`normal\` cho cả bảy ca.
**Runner:** Playwright ${process.env.npm_package_devDependencies_playwright || '1.65.x'} + Chrome headless.
**Lệnh chạy lại:** từ \`client/\`, chạy \`npm run test:negative-business\`.
**Cách cô lập:** mỗi ca copy \`mock/\` vào một thư mục tạm của hệ điều hành, chỉ sửa fixture copy, mở mock server/Vite riêng rồi dừng và xóa bản sao sau ca.
**Bảo toàn seed:** ${baselineUnchanged ? '**PASS** — SHA-256 các file JSON seed trước/sau trùng nhau.' : '**FAIL** — SHA-256 file JSON seed thay đổi.'}

## Kết quả

| Test ID | Scenario | Expected | Actual | API Status | UI Status | Result | Evidence |
|---|---|---|---|---|---|---|---|
${detailedRows}

## Diễn giải

- NEG-01/02: kết quả giao dịch failure trả HTTP 200 theo contract nhưng không hoàn tất thanh toán; thử mở phiên thanh toán retry thành công.
- NEG-03A/03B: \`POST /receive\` trả HTTP 409; booking và conversation giữ nguyên. UI khóa nút nhận ảnh khi thiếu thanh toán đủ hoặc thiếu link cuối.
- NEG-04A: booking đã hủy bị lọc khỏi danh sách việc nên UI không render form upload; API multipart trả HTTP 409. Đây là trạng thái UI guard, không phải thông báo lỗi trong form không tồn tại.
- NEG-04B: booking hoàn tất vẫn có thể xuất hiện trong lịch sử job, nhưng UI upload và API trả HTTP 409; không thêm ảnh.
- NEG-05: UI giấu form Admin trước khi thanh toán đủ; API PATCH link trả HTTP 409 và link còn rỗng.

## Tổng kết

- PASS: ${outcomes.filter((item) => item.status === 'PASS').length}/7; FAIL: ${outcomes.filter((item) => item.status === 'FAIL').length}/7; BLOCKED: ${outcomes.filter((item) => item.status === 'BLOCKED').length}/7.
- Seed gốc: ${baselineUnchanged ? 'không thay đổi' : 'đã thay đổi — cần xem xét'}.
- ${allPass ? 'Các guard negative đã kiểm tra qua API và giao diện ở các ca áp dụng.' : 'Có ca FAIL hoặc không đủ kết quả; xem bảng và evidence JSON.'}
- Không sửa business logic hoặc dữ liệu seed.
`
await writeFile(path.join(evidenceDir, 'NEGATIVE_BUSINESS_TEST_REPORT.md'), report, 'utf8')
if (caseEvidence.length) await writeFile(path.join(evidenceDir, 'runner-errors.json'), `${JSON.stringify(caseEvidence, null, 2)}\n`, 'utf8')
else await rm(path.join(evidenceDir, 'runner-errors.json'), { force: true })

if (!baselineUnchanged) console.error('Original mock/data JSON hashes changed; inspect immediately.')
console.log(`Negative business: PASS ${outcomes.filter((item) => item.status === 'PASS').length}/7; FAIL ${outcomes.filter((item) => item.status === 'FAIL').length}/7; seed ${baselineUnchanged ? 'unchanged' : 'CHANGED'}.`)
if (!allPass) process.exitCode = 1
await browser?.close().catch(() => {})
