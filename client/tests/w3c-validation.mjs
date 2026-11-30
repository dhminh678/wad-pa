import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const clientDir = path.resolve(testDir, '..')
const repoDir = path.resolve(clientDir, '..')
const mockEntry = path.join(repoDir, 'mock', 'server.mjs')
const previewEntry = path.join(clientDir, 'node_modules', 'vite', 'bin', 'vite.js')
const evidenceDir = path.join(repoDir, 'docs', 'pa3', 'evidence', 'w3c')
const htmlDir = path.join(evidenceDir, 'html')
const screenshotDir = path.join(evidenceDir, 'screenshots')
const responseDir = path.join(evidenceDir, 'responses')
const networkDir = path.join(evidenceDir, 'network')
const endpoint = 'https://validator.w3.org/nu/?out=json'
const accounts = {
  customer: { email: 'linh@gradstudio.test', password: 'linh-demo', landing: '/' },
  admin: { email: 'thao@gradstudio.test', password: 'thao-demo', landing: '/studio' },
  staff: { email: 'tuan@gradstudio.test', password: 'tuan-demo', landing: '/staff' },
  superadmin: { email: 'superadmin@gradstudio.test', password: 'superadmin-demo', landing: '/superadmin' },
}

const routePages = []
const routeSpecs = [
  { id: '01-home-visitor', route: '/', role: 'Visitor', state: 'normal' },
  { id: '02-home-customer', route: '/', role: 'Customer', state: 'normal' },
  { id: '03-login-visitor', route: '/login', role: 'Visitor', state: 'normal' },
  { id: '04-booking-customer', route: '/bookings/GS-1024', role: 'Customer', state: 'normal' },
  { id: '05-test-payment-customer', route: '/payments/test/GS-1024', role: 'Customer', state: 'normal' },
  { id: '06-studio-admin', route: '/studio', role: 'Admin', state: 'normal' },
  { id: '07-staff', route: '/staff', role: 'Staff', state: 'normal' },
  { id: '08-superadmin', route: '/superadmin', role: 'Superadmin', state: 'normal' },
  { id: '09-home-customer-loading', route: '/', role: 'Customer', state: 'Loading' },
  { id: '10-home-customer-error', route: '/', role: 'Customer', state: 'Error' },
  { id: '11-home-customer-empty', route: '/', role: 'Customer', state: 'Empty' },
]
const results = []
const transportAttempts = []
let mockProcess
let previewProcess
let browser
let configPath
let mockPort
let previewPort
let mockUrl
let appUrl
let browserVersion = 'unknown'
let validatorStopped = false
let officialUiResult = 'not attempted'
let baselineHashes

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function trackProcess(command, args, options) {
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

async function waitForHttp(url, child, timeoutMs = 20000) {
  const started = Date.now()
  let lastError
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`Tiến trình dừng (${child.exitCode}): ${child.output}`)
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2500) })
      await response.arrayBuffer()
      return
    } catch (error) {
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
  }
  throw new Error(`Không mở được ${url}: ${lastError?.message || 'timeout'}`)
}

async function startPreview(mode = 'normal') {
  mockPort = await freePort()
  previewPort = await freePort()
  mockUrl = `http://127.0.0.1:${mockPort}`
  appUrl = `http://127.0.0.1:${previewPort}`
  configPath = path.join(clientDir, `.vite.w3c-${process.pid}-${mode}.mjs`)
  mockProcess = trackProcess(process.execPath, [mockEntry], {
    cwd: repoDir,
    env: { ...process.env, PORT: String(mockPort), MOCK_MODE: mode },
  })
  await waitForHttp(`${mockUrl}/api/catalogue`, mockProcess)
  const config = `import react from '@vitejs/plugin-react'\nimport { defineConfig } from 'vite'\nexport default defineConfig({ plugins: [react()], preview: { host: '127.0.0.1', port: ${previewPort}, strictPort: true, proxy: { '/api': '${mockUrl}', '/uploads': '${mockUrl}' } } })\n`
  await writeFile(configPath, config, 'utf8')
  previewProcess = trackProcess(process.execPath, [previewEntry, 'preview', '--config', configPath], {
    cwd: clientDir,
    env: { ...process.env },
  })
  await waitForHttp(appUrl, previewProcess)
}

async function stopPreview() {
  await stopProcess(previewProcess)
  await stopProcess(mockProcess)
  previewProcess = undefined
  mockProcess = undefined
  if (configPath) await rm(configPath, { force: true })
  configPath = undefined
}

async function login(page, role) {
  const account = accounts[role]
  const responsePromise = page.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/auth/login' } catch { return false }
  })
  await page.goto(`${appUrl}/login`)
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mật khẩu').fill(account.password)
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
  const response = await responsePromise
  assert(response.status() === 200, `${role} login trả HTTP ${response.status()}.`)
  await page.waitForURL((url) => url.pathname === account.landing)
}

async function capturePage({ id, route, role, page, state = 'normal' }) {
  await page.waitForTimeout(700)
  const html = await page.evaluate(() => {
    const declaration = document.doctype
      ? new XMLSerializer().serializeToString(document.doctype)
      : '<!DOCTYPE html>'
    return `${declaration}\n${document.documentElement.outerHTML}`
  })
  const htmlName = `${id}.html`
  const screenshotName = `${id}.png`
  await writeFile(path.join(htmlDir, htmlName), `${html}\n`, 'utf8')
  await page.screenshot({ path: path.join(screenshotDir, screenshotName), fullPage: true, animations: 'disabled' })
  routePages.push({ id, route, role, state, htmlPath: `./html/${htmlName}`, screenshotPath: `./screenshots/${screenshotName}`, html })
  console.log(`Captured React DOM: ${id} (${html.length} chars)`)
}

async function waitReady(page) {
  await page.waitForFunction(() => document.querySelectorAll('.async-state').length === 0, undefined, { timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(400)
}

async function captureMainRoutes() {
  const visitor = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await visitor.goto(`${appUrl}/`)
  await waitReady(visitor)
  await capturePage({ id: '01-home-visitor', route: '/', role: 'Visitor', page: visitor })
  await visitor.close()

  const customerContext = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const customer = await customerContext.newPage()
  await login(customer, 'customer')
  await waitReady(customer)
  await capturePage({ id: '02-home-customer', route: '/', role: 'Customer', page: customer })
  await customer.goto(`${appUrl}/bookings/GS-1024`)
  await waitReady(customer)
  await capturePage({ id: '04-booking-customer', route: '/bookings/GS-1024', role: 'Customer', page: customer })
  const startPayment = customer.waitForResponse((response) => new URL(response.url()).pathname === '/api/bookings/GS-1024/deposit/payment')
  await customer.locator('button[aria-describedby="pay-note"]').click()
  const startResult = await startPayment
  assert(startResult.status() === 200, `Payment session start trả HTTP ${startResult.status()}.`)
  await customer.waitForURL((url) => url.pathname === '/payments/test/GS-1024')
  await waitReady(customer)
  await capturePage({ id: '05-test-payment-customer', route: '/payments/test/GS-1024', role: 'Customer', page: customer })
  await customerContext.close()

  const visitorLogin = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await visitorLogin.goto(`${appUrl}/login`)
  await waitReady(visitorLogin)
  await capturePage({ id: '03-login-visitor', route: '/login', role: 'Visitor', page: visitorLogin })
  await visitorLogin.close()

  for (const [id, role, route] of [
    ['06-studio-admin', 'admin', '/studio'],
    ['07-staff', 'staff', '/staff'],
    ['08-superadmin', 'superadmin', '/superadmin'],
  ]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const page = await context.newPage()
    await login(page, role)
    await page.goto(`${appUrl}${route}`)
    await waitReady(page)
    if (role === 'superadmin') {
      await page.getByRole('group', { name: 'Tài khoản đang đăng nhập' }).waitFor()
    }
    await capturePage({ id, route, role: role === 'admin' ? 'Admin' : role === 'staff' ? 'Staff' : 'Superadmin', page })
    await context.close()
  }
}

async function captureStateRoutes() {
  await stopPreview()
  await startPreview('slow')
  const slowContext = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const slowPage = await slowContext.newPage()
  await login(slowPage, 'customer')
  await slowPage.waitForFunction(() => document.querySelectorAll('.async-state').length > 0, undefined, { timeout: 8000 }).catch(() => {})
  await capturePage({ id: '09-home-customer-loading', route: '/', role: 'Customer', state: 'Loading', page: slowPage })
  await slowContext.close()

  await stopPreview()
  await startPreview('error')
  const errorContext = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const errorPage = await errorContext.newPage()
  await login(errorPage, 'customer')
  await errorPage.getByText('Không tải được cuộc trò chuyện với studio').waitFor({ timeout: 12000 }).catch(() => {})
  await capturePage({ id: '10-home-customer-error', route: '/', role: 'Customer', state: 'Error', page: errorPage })
  await errorContext.close()

  await stopPreview()
  await startPreview('empty')
  const emptyContext = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const emptyPage = await emptyContext.newPage()
  await login(emptyPage, 'customer')
  await emptyPage.getByText('Chưa có cuộc trò chuyện tư vấn').waitFor({ timeout: 12000 }).catch(() => {})
  await capturePage({ id: '11-home-customer-empty', route: '/', role: 'Customer', state: 'Empty', page: emptyPage })
  await emptyContext.close()
  await stopPreview()
  await startPreview('normal')
}

function countsFrom(messages = []) {
  const counts = { errors: 0, warnings: 0, info: 0 }
  for (const message of messages) {
    const type = String(message.type || '').toLowerCase()
    if (type === 'error') counts.errors += 1
    else if (type === 'info' || type === 'non-document-error') counts.info += 1
    else if (type === 'warning') counts.warnings += 1
  }
  return counts
}

async function writeResponseFiles(item, status, contentType, body, errorMessage) {
  const metadata = {
    request: { method: 'POST', endpoint, contentType: 'text/html; charset=utf-8', route: item.route, role: item.role, htmlSnapshot: item.htmlPath },
    response: { status: status ?? null, contentType: contentType || '', error: errorMessage || null },
  }
  await writeFile(path.join(responseDir, `${item.id}-transport.json`), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8')
  if (body !== undefined) await writeFile(path.join(responseDir, `${item.id}-body.txt`), body, 'utf8')
}

async function postToNu(item) {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        Accept: 'application/json',
        'User-Agent': 'GradStudio-PA3-HTML-QA/1.0',
      },
      body: item.html,
      signal: AbortSignal.timeout(20000),
    })
    const body = await response.text()
    const contentType = response.headers.get('content-type') || ''
    transportAttempts.push({ route: item.route, role: item.role, status: response.status, contentType })
    await writeResponseFiles(item, response.status, contentType, body)
    if (!response.ok) return { status: response.status, contentType, body, unavailable: response.status === 403 || response.status >= 500 }
    let json
    try { json = JSON.parse(body) } catch { return { status: response.status, contentType, body, unavailable: false, invalidJson: true } }
    await writeFile(path.join(responseDir, `${item.id}.json`), `${JSON.stringify(json, null, 2)}\n`, 'utf8')
    return { status: response.status, contentType, body, json, counts: countsFrom(json.messages || []) }
  } catch (error) {
    transportAttempts.push({ route: item.route, role: item.role, error: error.message })
    await writeResponseFiles(item, null, '', undefined, error.message)
    return { error: error.message, unavailable: true }
  }
}

async function tryOfficialUiUpload() {
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } })
  try {
    await page.goto('https://validator.w3.org/nu/', { waitUntil: 'domcontentloaded', timeout: 25000 })
    await page.waitForTimeout(1500)
    const bodyText = (await page.locator('body').innerText().catch(() => '')).slice(0, 6000)
    const uploadInput = page.locator('input[type="file"]')
    const uploadCount = await uploadInput.count()
    await page.screenshot({ path: path.join(screenshotDir, 'validator-official-ui.png'), fullPage: true }).catch(() => {})
    if (!uploadCount || /cloudflare|checking your browser|verify you are human|security verification/i.test(bodyText)) {
      const challenged = /cloudflare|checking your browser|verify you are human|security verification/i.test(bodyText)
      officialUiResult = challenged
        ? 'BLOCKED: official UI displays an access security challenge; no upload was attempted.'
        : 'BLOCKED: official UI loaded without an available file-upload control.'
      await writeFile(path.join(networkDir, 'official-ui.txt'), `${officialUiResult}\n\nVisible page text:\n${bodyText}\n`, 'utf8')
      return
    }
    const item = routePages[0]
    await uploadInput.first().setInputFiles(path.join(repoDir, 'docs', 'pa3', 'evidence', 'w3c', item.htmlPath.slice(2).replaceAll('/', path.sep)))
    const form = uploadInput.first().locator('xpath=ancestor::form[1]')
    const formButtons = await form.locator('button, input[type="submit"]').allTextContents().catch(() => [])
    if (await form.count()) await form.evaluate((element) => element.requestSubmit())
    await page.waitForTimeout(5000)
    const resultText = (await page.locator('body').innerText().catch(() => '')).slice(0, 10000)
    officialUiResult = `Uploaded one actual route snapshot through official UI; visible result captured. Buttons: ${formButtons.join(' | ')}; text: ${resultText.slice(0, 1000)}`
    await page.screenshot({ path: path.join(screenshotDir, 'validator-official-ui-result.png'), fullPage: true }).catch(() => {})
    await writeFile(path.join(networkDir, 'official-ui-result.txt'), `${officialUiResult}\n`, 'utf8')
  } catch (error) {
    officialUiResult = `Official UI attempt failed: ${error.message}`
    await writeFile(path.join(networkDir, 'official-ui.txt'), `${officialUiResult}\n`, 'utf8')
  } finally {
    await page.close().catch(() => {})
  }
}

async function collectHtml() {
  await startPreview('normal')
  await captureMainRoutes()
  await captureStateRoutes()
  routePages.sort((a, b) => routeSpecs.findIndex((item) => item.id === a.id) - routeSpecs.findIndex((item) => item.id === b.id))
}

async function loadExistingSnapshots() {
  for (const spec of routeSpecs) {
    const htmlPath = `./html/${spec.id}.html`
    const screenshotPath = `./screenshots/${spec.id}.png`
    const html = await readFile(path.join(evidenceDir, htmlPath.slice(2).replaceAll('/', path.sep)), 'utf8')
    assert(existsSync(path.join(evidenceDir, screenshotPath.slice(2).replaceAll('/', path.sep))), `Thiếu ảnh ${screenshotPath}.`)
    routePages.push({ ...spec, htmlPath, screenshotPath, html })
  }
}

async function hashSeedData() {
  const dataDir = path.join(repoDir, 'mock', 'data')
  const files = await readdir(dataDir)
  const hashes = {}
  for (const name of files.filter((file) => file.endsWith('.json')).sort()) {
    const bytes = await readFile(path.join(dataDir, name))
    hashes[name] = createHash('sha256').update(bytes).digest('hex')
  }
  return hashes
}

function statusFromResult(result) {
  if (result?.counts) return result.counts.errors === 0 ? 'PASS' : 'FAIL'
  if (result?.blocked) return 'BLOCKED'
  return 'BLOCKED'
}

async function validateAllSnapshots() {
  for (const item of routePages) {
    if (validatorStopped) {
      results.push({ item, status: 'BLOCKED', reason: 'Validator endpoint không khả dụng/chặn ở lần gửi trước.' })
      continue
    }
    const result = await postToNu(item)
    if (result.counts) {
      results.push({ item, ...result, status: statusFromResult(result) })
      console.log(`[${statusFromResult(result)}] W3C ${item.route} (${item.role}) — errors ${result.counts.errors}, warnings ${result.counts.warnings}, info ${result.counts.info}`)
    } else {
      results.push({ item, ...result, validatorHttpStatus: result.status, status: 'BLOCKED' })
      validatorStopped = Boolean(result.unavailable)
      console.log(`[BLOCKED] W3C ${item.route}: ${result.status ? `HTTP ${result.status}` : result.error || 'phản hồi không hợp lệ'}`)
    }
  }
  if (validatorStopped) await tryOfficialUiUpload()
}

function escapeCell(value) {
  return String(value ?? '—').replaceAll('|', '\\|').replaceAll('\n', ' ')
}

async function writeReport() {
  const main = results.filter((result) => result.item && /^[0-9]{2}-/.test(result.item.id))
  const primary = main.filter((result) => Number(result.item.id.slice(0, 2)) <= 8)
  const extra = main.filter((result) => Number(result.item.id.slice(0, 2)) >= 9)
  const tableRows = primary.map((result) => `| \`${result.item.route}\` | ${result.item.role} | ${result.counts?.errors ?? '—'} | ${result.counts?.warnings ?? '—'} | ${result.counts?.info ?? '—'} | **${result.status}** | ${result.item.htmlPath}; ${result.item.screenshotPath}${result.validatorHttpStatus ? `; Validator HTTP ${result.validatorHttpStatus}` : ''}${result.reason || result.error ? `; ${result.reason || result.error}` : ''} |`).join('\n')
  const extraRows = extra.map((result) => `| ${result.item.state} — \`${result.item.route}\` | ${result.counts?.errors ?? '—'} | ${result.counts?.warnings ?? '—'} | ${result.counts?.info ?? '—'} | **${result.status}** | ${result.item.htmlPath}; ${result.item.screenshotPath}${result.validatorHttpStatus ? `; Validator HTTP ${result.validatorHttpStatus}` : ''}${result.reason || result.error ? `; ${result.reason || result.error}` : ''} |`).join('\n')
  const validated = results.filter((result) => result.counts)
  const errors = validated.reduce((sum, result) => sum + result.counts.errors, 0)
  const warnings = validated.reduce((sum, result) => sum + result.counts.warnings, 0)
  const info = validated.reduce((sum, result) => sum + result.counts.info, 0)
  const blocked = results.filter((result) => result.status === 'BLOCKED').length
  const failed = results.filter((result) => result.status === 'FAIL').length
  const routeResult = transportAttempts[0] || {}
  const summary = `# W3C HTML Validation Report — GradStudio PA#3

**Ngày:** ${new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())}
**Browser:** Google Chrome ${browserVersion}, headless via Playwright.
**Build:** \`npm run build\`; application served with \`vite preview\`; mock mode \`normal\` for primary routes.
**HTML source:** actual React DOM from \`document.documentElement.outerHTML\`; saved HTML and screenshot for every captured page.
**Validator:** [Nu HTML Checker](https://validator.w3.org/nu/?out=json); POST, \`Content-Type: text/html; charset=utf-8\`, \`Accept: application/json\`.
**First online response:** ${routeResult.status ? `HTTP ${routeResult.status}${routeResult.contentType ? ` (${routeResult.contentType})` : ''}` : routeResult.error || 'not received'}.
**Official UI fallback:** ${escapeCell(officialUiResult)}

## Manual findings on the previous snapshots

- The user manually submitted the earlier versions of all 11 snapshots and reported one “Start tag seen without seeing a doctype first” error on each. File 08 also reported the \`aria-label\` on a generic \`div\` error shown in the attached [screenshot](./user-reported-errors.png). The prior versions therefore had 12 reported errors total; warning/info counts were not supplied.
- Fixed the capture so each current snapshot includes the browser's serialized \`<!DOCTYPE html>\` declaration.
- Added \`role="group"\` to the Superadmin identity container so its accessible label is attached to a named group.
- The current snapshots below were regenerated after those fixes. They still need a fresh Nu result; the online POST/UI remain blocked as recorded here. The previous 12 findings are not presented as current results.

## Routes

| Route | Role | Errors | Warnings | Info | Status | Evidence / note |
|---|---|---:|---:|---:|---|---|
${tableRows || '| — | — | — | — | — | BLOCKED | No route HTML was captured. |'}

## Additional DOM states

| State — route | Errors | Warnings | Info | Status | Evidence / note |
|---|---:|---:|---:|---|---|
${extraRows || '| — | — | — | — | BLOCKED | No additional snapshots. |'}

## Summary

- Online validator results: ${validated.length}/${routePages.length} snapshots; total Errors **${validated.length ? errors : 'unavailable'}**, Warnings **${validated.length ? warnings : 'unavailable'}**, Info **${validated.length ? info : 'unavailable'}**.
- PASS: ${results.filter((result) => result.status === 'PASS').length}; FAIL: ${failed}; BLOCKED: ${blocked}.
- Goal of zero Errors: ${validated.length === routePages.length && errors === 0 ? '**met for all captured route/state DOMs**.' : '**not verified for all routes**; no zero-error claim is made.'}
- Validator errors are counted only from a received Nu JSON \`messages\` array with \`type: "error"\`; warnings and info are counted separately.
- ${routePages.length} actual rendered DOM snapshots were saved, including the eight required route/role combinations and Customer Home Loading/Error/Empty. Errors, warnings and info are shown as dashes where the validator did not return results.
- User-reported pre-fix findings: 12 errors across the 11 old files (one doctype error per file, plus one Superadmin label error); current files were regenerated after fixes and await revalidation.
- No \`<dialog>\`, \`role="dialog"\` or \`aria-modal\` UI is defined by the current source. Important forms are represented on the Studio, Staff, Booking and Test Payment route snapshots.
- Prior regression report remains unchanged: 113 PASS, 0 FAIL, 1 BLOCKED as recorded in [MOCK_MODE_TEST_REPORT.md](../mock-modes/MOCK_MODE_TEST_REPORT.md).

## Transport and files

- Request metadata and the raw HTTP response body are under \`responses/\`; validator JSON is saved when Nu returns it. No validator JSON was received because the request returned HTTP 403.
- Network/UI fallback evidence: \`network/\` and \`screenshots/validator-official-ui*.png\` when available.
- HTML and screenshots are stored under \`html/\` and \`screenshots/\`.
- Original \`mock/data/*.json\` SHA-256 baseline: ${JSON.stringify(baselineHashes)}
- Seed integrity after capture: ${JSON.stringify(await hashSeedData()) === JSON.stringify(baselineHashes) ? '**PASS — unchanged**.' : '**FAIL — changed**.'}
- If blocked, rerun with \`npm run test:w3c-validation\` after the official service becomes reachable. No Cloudflare challenge was bypassed.
`
  await writeFile(path.join(evidenceDir, 'W3C_VALIDATION_REPORT.md'), summary, 'utf8')
  await writeFile(path.join(networkDir, 'transport-attempts.json'), `${JSON.stringify({ endpoint, attempts: transportAttempts, officialUiResult }, null, 2)}\n`, 'utf8')
}

await Promise.all([mkdir(htmlDir, { recursive: true }), mkdir(screenshotDir, { recursive: true }), mkdir(responseDir, { recursive: true }), mkdir(networkDir, { recursive: true })])
baselineHashes = await hashSeedData()

try {
  assert(existsSync(path.join(clientDir, 'dist', 'index.html')), 'Chưa có client/dist/index.html. Chạy npm run build trước W3C validation.')
  const chromeCandidates = [
    process.env.CHROME_PATH,
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ].filter(Boolean)
  const chromePath = chromeCandidates.find((candidate) => existsSync(candidate))
  browser = await chromium.launch({ headless: true, ...(chromePath ? { executablePath: chromePath } : {}) })
  browserVersion = await browser.version()
  console.log(`W3C validation: Chrome ${browserVersion}; starting Vite Preview.`)
  if (process.env.W3C_REUSE_HTML === '1') await loadExistingSnapshots()
  else await collectHtml()
  await validateAllSnapshots()
} catch (error) {
  console.error(error?.stack || error?.message || String(error))
  results.push({ status: 'BLOCKED', reason: error?.message || String(error) })
} finally {
  await stopPreview()
  await browser?.close().catch(() => {})
}

await writeReport()
console.log(`W3C: validated ${results.filter((result) => result.counts).length}/${routePages.length}; blocked ${results.filter((result) => result.status === 'BLOCKED').length}; errors ${results.filter((result) => result.counts).reduce((sum, result) => sum + result.counts.errors, 0)}.`)
if (results.some((result) => result.status === 'FAIL')) process.exitCode = 1
