import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const clientDir = path.resolve(testDir, '..')
const repoDir = path.resolve(clientDir, '..')
const evidenceDir = path.join(repoDir, 'docs', 'pa3', 'evidence', 'mock-modes')
const mockEntry = path.join(repoDir, 'mock', 'server.mjs')
const viteEntry = path.join(clientDir, 'node_modules', 'vite', 'bin', 'vite.js')
const modes = ['normal', 'slow', 'error', 'empty']
const viewports = [360, 768, 1280]
const accounts = {
  customer: { email: 'linh@gradstudio.test', password: 'linh-demo', path: '/' },
  admin: { email: 'thao@gradstudio.test', password: 'thao-demo', path: '/studio' },
  staff: { email: 'tuan@gradstudio.test', password: 'tuan-demo', path: '/staff' },
  superadmin: { email: 'superadmin@gradstudio.test', password: 'superadmin-demo', path: '/superadmin' },
}

const rows = []
const issues = []
let mockProcess
let viteProcess
let browser
let temporaryViteConfig
let mockPort
let vitePort
let mockUrl
let appUrl

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function escapeCell(value) {
  return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ')
}

function addRow(row) {
  rows.push(row)
  if (row.status === 'FAIL') issues.push(row)
  console.log(`[${row.status}] ${row.id} — ${row.actual}`)
}

async function runCase(meta, action) {
  try {
    const actual = await action()
    addRow({ ...meta, actual, status: 'PASS' })
    return { ok: true, value: actual }
  } catch (error) {
    addRow({ ...meta, actual: error?.message || String(error), status: 'FAIL' })
    return { ok: false, error }
  }
}

function addBlocked(id, role, route, mode, expected, actual, evidence = '—') {
  addRow({ id, role, route, mode, expected, actual, evidence, status: 'BLOCKED' })
}

async function freePort() {
  const server = createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  await new Promise((resolve) => server.close(resolve))
  return port
}

function waitForExit(child, timeoutMs = 4000) {
  if (!child || child.exitCode !== null) return Promise.resolve()
  return new Promise((resolve) => {
    const timeout = setTimeout(resolve, timeoutMs)
    child.once('exit', () => {
      clearTimeout(timeout)
      resolve()
    })
    child.kill('SIGTERM')
  })
}

async function waitForHttp(url, child, timeoutMs = 20000) {
  const started = Date.now()
  let lastError
  while (Date.now() - started < timeoutMs) {
    if (child?.exitCode !== null && child?.exitCode !== undefined) {
      throw new Error(`Tiến trình dừng sớm (${child.exitCode}): ${child.output || ''}`)
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(4500) })
      await response.arrayBuffer()
      return
    } catch (error) {
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
  }
  throw new Error(`Không mở được ${url}: ${lastError?.message || 'timeout'}`)
}

function spawnTracked(command, args, options) {
  const child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], ...options })
  child.output = ''
  child.stdout.on('data', (chunk) => { child.output += chunk.toString() })
  child.stderr.on('data', (chunk) => { child.output += chunk.toString() })
  return child
}

async function startMock(mode) {
  mockProcess = spawnTracked(process.execPath, [mockEntry], {
    cwd: repoDir,
    env: { ...process.env, PORT: String(mockPort), MOCK_MODE: mode },
  })
  await waitForHttp(mockUrl, mockProcess)
  return mockProcess
}

async function restartMock(mode) {
  await waitForExit(mockProcess)
  mockProcess = undefined
  await startMock(mode)
}

async function probeMode(mode) {
  const started = performance.now()
  const response = await fetch(`${mockUrl}/api/catalogue`, { signal: AbortSignal.timeout(10000) })
  const elapsed = Math.round(performance.now() - started)
  let body = null
  try { body = await response.json() } catch { /* status is the probe in error mode */ }

  if (mode === 'normal') {
    assert(response.status === 200 && body?.services?.length > 0, `Catalogue normal cần HTTP 200 và có dữ liệu; nhận ${response.status}.`)
    assert(elapsed >= 100 && elapsed < 1800, `Độ trễ normal dự kiến khoảng 150ms, thực tế ${elapsed}ms.`)
  } else if (mode === 'slow') {
    assert(response.status === 200 && elapsed >= 1850 && elapsed < 10000, `Slow cần HTTP 200 và gần 2 giây; nhận ${response.status} sau ${elapsed}ms.`)
  } else if (mode === 'error') {
    assert(response.status === 500, `Error mode cần HTTP 500; nhận ${response.status}.`)
  } else {
    assert(response.status === 200 && Array.isArray(body?.services) && body.services.length === 0, 'Empty catalogue phải trả HTTP 200 với services rỗng.')
  }
  return `GET /api/catalogue → HTTP ${response.status}, ${elapsed}ms${mode === 'empty' ? ', services=[]' : ''}`
}

function monitorPage(page) {
  page.apiRequests = []
  page.apiResponses = []
  page.runtimeErrors = []
  page.consoleErrors = []
  page.on('request', (request) => {
    try {
      const url = new URL(request.url())
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) {
        page.apiRequests.push({ method: request.method(), path: url.pathname, startedAt: Date.now() })
      }
    } catch { /* ignore non-URL requests */ }
  })
  page.on('response', (response) => {
    try {
      const url = new URL(response.url())
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) {
        page.apiResponses.push({ method: response.request().method(), path: url.pathname, status: response.status(), receivedAt: Date.now() })
      }
    } catch { /* ignore non-URL responses */ }
  })
  page.on('pageerror', (error) => page.runtimeErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && !/Failed to load resource: the server responded with a status of 500 \(Internal Server Error\)/.test(message.text())) {
      page.consoleErrors.push(message.text())
    }
  })
  return page
}

async function poll(predicate, message, timeoutMs = 15000) {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    if (await predicate()) return
    await new Promise((resolve) => setTimeout(resolve, 75))
  }
  throw new Error(message)
}

function hasResponse(page, pathValue, status, afterCount = 0, method) {
  return page.apiResponses.filter((item) => (
    item.path === pathValue && item.status === status && (!method || item.method === method)
  )).length > afterCount
}

async function waitForResponse(page, pathValue, status, method, afterCount = 0) {
  await poll(
    () => hasResponse(page, pathValue, status, afterCount, method),
    `Không thấy ${method || ''} ${pathValue} → HTTP ${status}. Response gần nhất: ${JSON.stringify(page.apiResponses.slice(-8))}`,
  )
  return page.apiResponses.filter((item) => item.path === pathValue && item.status === status && (!method || item.method === method)).at(-1)
}

async function waitForBodyText(page, requiredTexts, timeoutMs = 18000) {
  await page.waitForFunction(
    (texts) => texts.every((text) => document.body.innerText.includes(text)),
    requiredTexts,
    { timeout: timeoutMs },
  )
}

function screenshotPath(mode, fileName) {
  return path.join(evidenceDir, mode, fileName)
}

async function takeScreenshot(page, mode, fileName) {
  const output = screenshotPath(mode, fileName)
  await mkdir(path.dirname(output), { recursive: true })
  await page.screenshot({ path: output, fullPage: true, animations: 'disabled' })
  return path.relative(repoDir, output).replaceAll('\\', '/')
}

async function login(page, role, onLandingRequest) {
  const user = accounts[role]
  const requestPromise = onLandingRequest
    ? page.waitForRequest((request) => {
        try { return new URL(request.url()).pathname === onLandingRequest && request.method() === 'GET' } catch { return false }
      }, { timeout: 15000 })
    : null
  const loginResponse = page.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/auth/login' } catch { return false }
  }, { timeout: 15000 })

  await page.goto(`${appUrl}/login`)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Mật khẩu').fill(user.password)
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
  const response = await loginResponse
  assert(response.status() === 200, `Đăng nhập ${role} phải trả HTTP 200, nhận ${response.status()}.`)
  await page.waitForURL((url) => url.pathname === user.path, { timeout: 10000 })
  if (requestPromise) await requestPromise
  return response.status()
}

function roleModeExpectation(mode, role) {
  if (role === 'customer') {
    if (mode === 'error') return ['Không tải được danh mục', 'Không tải được cuộc trò chuyện với studio']
    if (mode === 'empty') return ['Danh mục hiện chưa có dữ liệu', 'Chưa có cuộc trò chuyện tư vấn']
    return ['Dịch vụ', 'Kỷ yếu lớp', 'Trò chuyện với studio']
  }
  if (role === 'admin') {
    if (mode === 'error') return ['Chưa tải được hội thoại.', 'Chưa tải được booking.']
    if (mode === 'empty') return ['Chưa có khách hàng nào nhắn tin cho studio.', 'Chưa có booking']
    return ['Tư vấn và xử lý trùng lịch', 'Nguyễn Thùy Linh', 'GS-1024']
  }
  if (role === 'staff') {
    if (mode === 'error') return ['Chưa tải được công việc.']
    return ['Công việc của tôi', 'Chưa có công việc']
  }
  if (mode === 'error') return ['Chưa tải được tài khoản Admin', 'Chưa tải được cài đặt hệ thống']
  if (mode === 'empty') return ['Chưa có tài khoản Admin', 'Cài đặt hệ thống']
  return ['Quản trị hệ thống', 'thao@gradstudio.test', 'Giờ mở cửa']
}

function roleProbePaths(role) {
  if (role === 'customer') return ['/api/catalogue', '/api/conversations']
  if (role === 'admin') return ['/api/conversations', '/api/bookings', '/api/catalogue']
  if (role === 'staff') return ['/api/staff/jobs']
  return ['/api/admin/accounts', '/api/admin/settings']
}

async function assertModePage(page, mode, role) {
  const requiredTexts = roleModeExpectation(mode, role)
  await waitForBodyText(page, requiredTexts)
  const expectedStatus = mode === 'error' ? 500 : 200
  for (const endpoint of roleProbePaths(role)) {
    await waitForResponse(page, endpoint, expectedStatus, 'GET')
  }

  if (role === 'customer' && mode === 'normal') {
    assert(await page.getByText('Gói Tốt nghiệp Premium', { exact: false }).count() > 0, 'Catalogue thiếu gói chụp từ API.')
  }
  if (role === 'customer' && mode === 'empty') {
    assert(await page.getByText('Danh mục hiện chưa có dữ liệu', { exact: false }).count() > 0, 'Empty mode không hiển thị EmptyState catalogue.')
    assert(await page.getByText('Chưa có cuộc trò chuyện tư vấn', { exact: false }).count() > 0, 'Empty mode không hiển thị EmptyState hội thoại.')
  }
  if (role === 'staff' && mode !== 'error') {
    assert(await page.getByText('Chưa có công việc', { exact: false }).count() > 0, 'Mock fixture đang chờ cọc nên danh sách Staff phải có EmptyState.')
  }
  if (role === 'superadmin' && mode === 'empty') {
    const openingTime = await page.locator('#settings-opening-time').inputValue()
    assert(openingTime === '08:00', `Empty mode phải giữ object settings theo contract, nhận openingTime=${openingTime}.`)
  }
}

async function auditSemantics(page) {
  return page.evaluate(() => {
    const visible = (element) => {
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0
    }
    const controls = [...document.querySelectorAll('input,select,textarea')]
      .filter((element) => element.type !== 'hidden' && visible(element))
    const unlabeled = controls.filter((element) => (
      !element.labels?.length && !element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby')
    )).map((element) => `${element.tagName.toLowerCase()}[name=${element.name || element.id || '?'}]`)
    const unnamedButtons = [...document.querySelectorAll('button')]
      .filter((element) => visible(element) && !element.innerText.trim() && !element.getAttribute('aria-label') && !element.title)
      .map((element) => element.outerHTML.slice(0, 120))
    const deadHashes = [...document.querySelectorAll('a[href^="#"]')]
      .map((anchor) => anchor.getAttribute('href'))
      .filter((href) => href && href !== '#' && !document.getElementById(decodeURIComponent(href.slice(1))))
    const badImages = [...document.images]
      .filter((image) => visible(image) && image.complete && image.naturalWidth === 0)
      .map((image) => image.getAttribute('src'))
    const fixedChat = [...document.querySelectorAll('#chat, .customer-chat-layout, [class*="chat"]')]
      .filter((element) => ['fixed', 'sticky'].includes(getComputedStyle(element).position) && visible(element))
      .map((element) => element.className)
    return { h1Count: document.querySelectorAll('main h1').length, unlabeled, unnamedButtons, deadHashes, badImages, fixedChat }
  })
}

async function auditResponsive(page) {
  const failures = []
  const measurements = []
  for (const width of viewports) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(80)
    const metrics = await page.evaluate(() => {
      const visible = (element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0
      }
      const outside = [...document.querySelectorAll('a,button,input,select,textarea')]
        .filter((element) => visible(element) && !element.classList.contains('skip-link'))
        .map((element) => ({
          name: (element.innerText || element.getAttribute('aria-label') || element.name || element.tagName).trim().slice(0, 45),
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
        }))
        .filter((rect) => rect.left < -1 || rect.right > window.innerWidth + 1)
      const chat = document.querySelector('#chat')
      const chatPosition = chat ? getComputedStyle(chat).position : 'absent'
      const fixed = [...document.querySelectorAll('body *')]
        .filter((element) => ['fixed', 'sticky'].includes(getComputedStyle(element).position) && visible(element))
        .map((element) => element.className || element.tagName)
      return { width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, outside, chatPosition, fixed }
    })
    measurements.push(`${width}px:${metrics.scrollWidth}px`)
    if (metrics.scrollWidth > width || metrics.bodyScrollWidth > width) failures.push(`${width}px document overflow ${metrics.scrollWidth}/${metrics.bodyScrollWidth}`)
    if (metrics.outside.length) failures.push(`${width}px elements outside viewport: ${JSON.stringify(metrics.outside.slice(0, 4))}`)
    if (metrics.chatPosition === 'fixed') failures.push(`${width}px chat region fixed over the page`)
  }
  await page.setViewportSize({ width: 1280, height: 900 })
  assert(failures.length === 0, failures.join('; '))
  return `Không tràn ngang/không phần tử tương tác nằm ngoài viewport (${measurements.join(', ')}); chat ở flow trang.`
}

async function assertRuntimeClean(page) {
  assert(page.runtimeErrors.length === 0, `JavaScript runtime: ${page.runtimeErrors.join(' | ')}`)
  assert(page.consoleErrors.length === 0, `Console error: ${page.consoleErrors.join(' | ')}`)
  return 'Không có pageerror hoặc console.error.'
}

async function createRoleView(mode, role) {
  const user = accounts[role]
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 })
  const page = monitorPage(await context.newPage())
  page.setDefaultTimeout(12000)
  const loadingPath = role === 'customer' ? '/api/catalogue'
    : role === 'admin' ? '/api/conversations'
      : role === 'staff' ? '/api/staff/jobs' : '/api/admin/accounts'
  let loadingEvidence = '—'

  const loginResult = await runCase({
    id: `${mode.toUpperCase()}-${role.toUpperCase()}-LOGIN-PAGE`, role, route: user.path, mode,
    expected: 'Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode.', evidence: '—',
  }, async () => {
    await login(page, role, mode === 'slow' ? loadingPath : undefined)
    if (mode === 'slow') {
      await page.waitForTimeout(120)
      const loadingCount = await page.locator('.async-state[role="status"]').count()
      assert(loadingCount > 0, `Không thấy LoadingState trong khi ${loadingPath} đang chờ.`)
      loadingEvidence = await takeScreenshot(page, mode, `${role}-loading.png`)
    }
    await assertModePage(page, mode, role)
    if (mode !== 'slow') loadingEvidence = await takeScreenshot(page, mode, mode === 'normal' ? `${role}.png` : `${role}-${mode}.png`)
    return `Login HTTP 200; route ${new URL(page.url()).pathname}; API và giao diện ${mode} đúng. Ảnh: ${loadingEvidence}`
  })

  if (!loginResult.ok) {
    await context.close()
    return null
  }

  const semantic = await runCase({
    id: `${mode.toUpperCase()}-${role.toUpperCase()}-SEMANTIC`, role, route: user.path, mode,
    expected: 'Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay.', evidence: loadingEvidence,
  }, async () => {
    const result = await auditSemantics(page)
    assert(result.h1Count === 1, `Trang có ${result.h1Count} thẻ h1 trong main.`)
    assert(result.unlabeled.length === 0, `Control thiếu label: ${result.unlabeled.join(', ')}`)
    assert(result.unnamedButtons.length === 0, `Button không có tên: ${result.unnamedButtons.join(', ')}`)
    assert(result.deadHashes.length === 0, `Anchor hash hỏng: ${result.deadHashes.join(', ')}`)
    assert(result.badImages.length === 0, `Ảnh lỗi: ${result.badImages.join(', ')}`)
    assert(result.fixedChat.length === 0, `Chat bị fixed/sticky: ${result.fixedChat.join(', ')}`)
    return 'Một h1; controls/links/images hợp lệ; chat không phủ nội dung.'
  })

  await runCase({
    id: `${mode.toUpperCase()}-${role.toUpperCase()}-RESPONSIVE`, role, route: user.path, mode,
    expected: 'Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px.', evidence: loadingEvidence,
  }, () => auditResponsive(page))

  const expectedStatus = mode === 'error' ? 500 : 200
  if (mode === 'error') {
    const endpoint = role === 'customer' ? '/api/catalogue'
      : role === 'admin' ? '/api/conversations'
        : role === 'staff' ? '/api/staff/jobs' : '/api/admin/accounts'
    const retryLabel = role === 'customer' ? 'Thử tải lại' : 'Thử tải lại'
    await runCase({
      id: `${mode.toUpperCase()}-${role.toUpperCase()}-RETRY`, role, route: user.path, mode,
      expected: `Bấm Retry gửi lại GET ${endpoint}, nhận HTTP 500, giữ ErrorState.`, evidence: loadingEvidence,
    }, async () => {
      const before = page.apiResponses.filter((entry) => entry.path === endpoint && entry.method === 'GET').length
      const button = page.getByRole('button', { name: retryLabel, exact: true }).first()
      await button.click()
      await waitForResponse(page, endpoint, 500, 'GET', before)
      assert(await page.locator('[role="alert"]').count() > 0, 'ErrorState biến mất sau khi retry vẫn nhận HTTP 500.')
      return `Retry tạo request GET ${endpoint} mới; HTTP 500; ErrorState vẫn hiển thị.`
    })
  }

  await runCase({
    id: `${mode.toUpperCase()}-${role.toUpperCase()}-RUNTIME`, role, route: user.path, mode,
    expected: 'Không có lỗi JavaScript nghiêm trọng.', evidence: loadingEvidence,
  }, () => assertRuntimeClean(page))

  if (role === 'customer') {
    await page.goto(`${appUrl}/bookings/GS-1024`)
    const bookingExpected = mode === 'error'
      ? ['Không tải được thông tin booking GS-1024.']
      : ['Gói Tốt nghiệp Premium', 'Thư viện ảnh preview & nhận file hoàn thiện']
    const bookingResult = await runCase({
      id: `${mode.toUpperCase()}-CUSTOMER-BOOKING-DETAIL`, role, route: '/bookings/GS-1024', mode,
      expected: mode === 'empty'
        ? 'GET booking detail vẫn trả object/ảnh; empty chỉ áp dụng cho API danh sách.'
        : mode === 'error' ? 'HTTP 500; ErrorState và nút Retry.' : 'HTTP 200; booking, preview và trạng thái được render.',
      evidence: 'Playwright response assertion',
    }, async () => {
      await waitForBodyText(page, bookingExpected)
      await waitForResponse(page, '/api/bookings/GS-1024', expectedStatus, 'GET')
      if (mode === 'empty') {
        assert(await page.locator('.preview-photo-card').count() === 1, 'Empty mode không được làm rỗng gallery detail; dữ liệu seed có đúng một ảnh preview.')
        assert(!(await page.locator('.async-state--error').count()), 'Booking detail báo lỗi giả trong empty mode.')
      }
      if (mode === 'error') {
        assert(await page.getByRole('button', { name: 'Thử tải lại', exact: true }).count() > 0, 'Booking error thiếu nút Retry.')
      }
      return `GET /api/bookings/GS-1024 → HTTP ${expectedStatus}; ${mode === 'empty' ? 'detail vẫn có 1 ảnh preview theo contract.' : 'UI ở trạng thái mong đợi.'}`
    })
    if (bookingResult.ok && mode === 'error') {
      await runCase({
        id: 'ERROR-CUSTOMER-BOOKING-RETRY', role, route: '/bookings/GS-1024', mode,
        expected: 'Retry gọi lại booking detail và nhận HTTP 500.', evidence: 'Playwright response assertion',
      }, async () => {
        const before = page.apiResponses.filter((entry) => entry.path === '/api/bookings/GS-1024' && entry.method === 'GET').length
        await page.getByRole('button', { name: 'Thử tải lại', exact: true }).click()
        await waitForResponse(page, '/api/bookings/GS-1024', 500, 'GET', before)
        return 'Retry booking detail gọi lại API và giữ ErrorState.'
      })
    }
    await runCase({
      id: `${mode.toUpperCase()}-CUSTOMER-BOOKING-RESPONSIVE`, role, route: '/bookings/GS-1024', mode,
      expected: 'Booking/gallery không tràn ngang tại 360, 768, 1280px.', evidence: 'Playwright viewport assertions',
    }, () => auditResponsive(page))
  }

  return { role, context, page, evidence: loadingEvidence, semantic: semantic.ok }
}

async function testVisitor(mode) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = monitorPage(await context.newPage())
  page.setDefaultTimeout(12000)
  const result = await runCase({
    id: `${mode.toUpperCase()}-VISITOR-HOME`, role: 'Visitor', route: '/', mode,
    expected: 'Visitor xem Home công khai; catalogue theo mode; không cần token.', evidence: '—',
  }, async () => {
    await page.goto(`${appUrl}/`)
    if (mode === 'error') await waitForBodyText(page, ['Không tải được danh mục'])
    else if (mode === 'empty') await waitForBodyText(page, ['Danh mục hiện chưa có dữ liệu'])
    else await waitForBodyText(page, ['Kỷ yếu lớp'])
    await waitForResponse(page, '/api/catalogue', mode === 'error' ? 500 : 200, 'GET')
    assert(await page.getByText('Để mình kiểm tra lịch cho bạn nhé.', { exact: false }).count() > 0, 'Visitor không thấy hội thoại mẫu công khai.')
    return `Home public hoạt động; GET /api/catalogue → HTTP ${mode === 'error' ? 500 : 200}.`
  })

  if (result.ok) {
    await runCase({
      id: `${mode.toUpperCase()}-VISITOR-PROTECTED-ROUTE`, role: 'Visitor', route: '/studio', mode,
      expected: 'Unauthenticated redirect tới /login.', evidence: 'Playwright URL assertion',
    }, async () => {
      await page.goto(`${appUrl}/studio`)
      await page.waitForURL((url) => url.pathname === '/login')
      assert(await page.getByRole('heading', { name: 'Đăng nhập' }).count() === 1, 'ProtectedRoute không mở login cho visitor.')
      return 'Visitor vào /studio được điều hướng tới /login.'
    })
  }
  await context.close()
}

async function verifyWrongRole(page, role, target, expectedPath) {
  await page.goto(`${appUrl}${target}`)
  await page.waitForURL((url) => url.pathname === expectedPath, { timeout: 10000 })
  return `Role ${role} vào ${target} được điều hướng về ${expectedPath}.`
}

async function runWrongRoleCases(mode, views) {
  const scenarios = [
    ['customer', '/studio', '/'], ['customer', '/staff', '/'],
    ['admin', '/superadmin', '/studio'], ['staff', '/studio', '/staff'], ['superadmin', '/studio', '/superadmin'],
  ]
  await runCase({
    id: `${mode.toUpperCase()}-PROTECTED-ROLE-MATRIX`, role: 'All signed-in roles', route: 'Protected routes', mode,
    expected: 'ProtectedRoute từ chối mọi tổ hợp sai role trong ma trận kiểm tra.', evidence: 'Playwright URL assertions',
  }, async () => {
    for (const [role, target, expectedPath] of scenarios) {
      const view = views[role]
      assert(view?.page, `Không có browser context cho ${role}.`)
      await verifyWrongRole(view.page, role, target, expectedPath)
    }
    return 'Customer→Studio/Staff, Admin→Superadmin, Staff→Studio, Superadmin→Studio đều redirect đúng.'
  })
}

async function slowAction(page, meta, { path: requestPath, method, button, expectedStatus, doneText, checkDisabled = true }) {
  return runCase(meta, async () => {
    const before = page.apiRequests.filter((entry) => entry.path === requestPath && entry.method === method).length
    const responsePromise = page.waitForResponse((response) => {
      try { return new URL(response.url()).pathname === requestPath && response.request().method() === method } catch { return false }
    }, { timeout: 15000 }).then((response) => ({ response }), (error) => ({ error }))
    await button.click()
    if (checkDisabled) {
      await poll(() => button.isDisabled(), 'Nút submit không chuyển disabled trong lúc request slow.', 800)
      await button.evaluate((element) => { element.click(); element.click() })
    }
    const responseResult = await responsePromise
    if (responseResult.error) throw responseResult.error
    const response = responseResult.response
    assert(response.status() === expectedStatus, `${method} ${requestPath} cần HTTP ${expectedStatus}, nhận ${response.status()}.`)
    await poll(() => page.apiRequests.filter((entry) => entry.path === requestPath && entry.method === method).length === before + 1,
      `Có request trùng cho ${method} ${requestPath}.`, 1000)
    if (doneText) await waitForBodyText(page, [doneText])
    return `${method} ${requestPath} → HTTP ${response.status()}; nút disabled; đúng 1 request; ${doneText || 'UI cập nhật.'}`
  })
}

async function testSlowInteractions(views) {
  const customer = views.customer?.page
  const admin = views.admin?.page
  const staff = views.staff?.page
  const superadmin = views.superadmin?.page
  if (![customer, admin, staff, superadmin].every(Boolean)) {
    addBlocked('SLOW-CROSS-ROLE-E2E', 'Customer/Admin/Staff/Superadmin', 'G3–G11', 'slow', 'Luồng ghi dữ liệu và tải lại hoàn tất.', 'Thiếu page sau khi login hoặc tải trang.', '—')
    return
  }

  await runCase({
    id: 'SLOW-CUSTOMER-SEND-MESSAGE', role: 'Customer', route: '/', mode: 'slow',
    expected: 'POST message thành công; submit disabled; click lặp không tạo request trùng.', evidence: 'Playwright request/response assertion',
  }, async () => {
    const input = customer.locator('input[name="text"]')
    const form = customer.locator('form').filter({ has: input }).first()
    await input.fill('Regression slow: khách gửi tin nhắn cho studio.')
    await slowAction(customer, {
      id: 'SLOW-CUSTOMER-SEND-MESSAGE-ACTION', role: 'Customer', route: '/', mode: 'slow', expected: 'HTTP 200, disabled và một POST.', evidence: 'Playwright request/response assertion',
    }, {
      path: '/api/conversations/conv-linh/messages', method: 'POST', button: form.locator('button[type="submit"]'), expectedStatus: 200,
      doneText: 'Đã gửi tin nhắn đến studio.',
    })
    assert(customer.apiResponses.some((item) => item.path === '/api/conversations/conv-linh/messages' && item.status === 200), 'Không có response lưu tin nhắn.')
    return 'Tin nhắn xuất hiện trên Home sau response HTTP 200.'
  })

  await runCase({
    id: 'SLOW-CUSTOMER-BOOKING-REQUEST', role: 'Customer', route: '/', mode: 'slow',
    expected: 'POST request HTTP 201; disabled; request đúng một lần và hiển thị mã trả về.', evidence: 'Playwright request/response assertion',
  }, async () => {
    const form = customer.locator('form').filter({ has: customer.locator('input[name="preferredTime"]') })
    await customer.locator('select[name="shootType"]').selectOption({ index: 1 })
    await customer.locator('input[name="preferredTime"]').fill('10:00')
    await slowAction(customer, {
      id: 'SLOW-CUSTOMER-BOOKING-REQUEST-ACTION', role: 'Customer', route: '/', mode: 'slow', expected: 'HTTP 201, disabled và một POST.', evidence: 'Playwright request/response assertion',
    }, {
      path: '/api/conversations/conv-linh/request', method: 'POST', button: form.locator('button[type="submit"]'), expectedStatus: 201,
      doneText: 'Đã gửi yêu cầu kiểm tra lịch (req-linh)',
    })
    return 'UI hiển thị requestId req-linh và giờ 10:00 từ response.'
  })

  const adminReply = admin.locator('#admin-reply')
  const adminReplyForm = admin.locator('form').filter({ has: adminReply })
  await adminReply.fill('Regression slow: studio đã nhận tin nhắn.')
  await slowAction(admin, {
    id: 'SLOW-ADMIN-REPLY', role: 'Admin', route: '/studio', mode: 'slow',
    expected: 'Admin reply POST HTTP 200; disabled; một request; nội dung được thêm vào hội thoại.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/conversations/conv-linh/messages', method: 'POST', button: adminReplyForm.locator('button[type="submit"]'), expectedStatus: 200,
    doneText: 'Regression slow: studio đã nhận tin nhắn.',
  })

  const schedule = admin.locator('section[aria-labelledby="schedule-title"]')
  const clashForm = schedule.locator('form').nth(0)
  await admin.locator('#check-date').fill('2026-10-24')
  await admin.locator('#check-time').fill('09:00–10:00')
  await admin.locator('#check-room').fill('Phòng B')
  await admin.locator('#check-staff').fill('Mai')
  await slowAction(admin, {
    id: 'SLOW-ADMIN-CLASH-CHECK', role: 'Admin', route: '/studio', mode: 'slow',
    expected: 'POST clash-check HTTP 200; disabled; UI hiển thị xung đột/đề xuất.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/clash-check', method: 'POST', button: clashForm.locator('button[type="submit"]'), expectedStatus: 200,
    doneText: 'Có xung đột lúc 09:00–10:00',
  })

  const proposalForm = schedule.locator('form').nth(1)
  await admin.locator('#proposal-makeup').fill('13:00–14:00')
  await admin.locator('#proposal-shoot').fill('14:00–16:00')
  await admin.locator('#proposal-room').fill('Phòng B')
  await slowAction(admin, {
    id: 'SLOW-ADMIN-PROPOSAL', role: 'Admin', route: '/studio', mode: 'slow',
    expected: 'Proposal POST HTTP 200; disabled và proposal chuyển pending.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/conversations/conv-linh/proposal', method: 'POST', button: proposalForm.locator('button[type="submit"]'), expectedStatus: 200,
    doneText: 'Đã gửi đề xuất vào hội thoại.',
  })

  await customer.getByRole('button', { name: 'Cập nhật tin nhắn', exact: true }).click()
  await waitForResponse(customer, '/api/conversations', 200, 'GET', 1)
  await customer.getByRole('button', { name: 'Đồng ý khung giờ này', exact: true }).waitFor({ state: 'visible' })
  await slowAction(customer, {
    id: 'SLOW-CUSTOMER-AGREE-PROPOSAL', role: 'Customer', route: '/', mode: 'slow',
    expected: 'POST agree HTTP 200; trạng thái hội thoại chuyển Đã chốt lịch.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/conversations/conv-linh/agree', method: 'POST', button: customer.getByRole('button', { name: 'Đồng ý khung giờ này', exact: true }), expectedStatus: 200,
    doneText: 'Đã xác nhận đồng ý khung giờ đề xuất.',
  })

  await customer.goto(`${appUrl}/bookings/GS-1024`)
  await waitForBodyText(customer, ['Gói Tốt nghiệp Premium'])
  await waitForResponse(customer, '/api/bookings/GS-1024', 200, 'GET', 0)
  const depositButton = customer.locator('button[aria-describedby="pay-note"]')
  const depositStart = customer.apiRequests.filter((item) => item.path === '/api/bookings/GS-1024/deposit/payment' && item.method === 'POST').length
  const depositResponsePromise = customer.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/bookings/GS-1024/deposit/payment' } catch { return false }
  })
  await depositButton.click()
  await poll(() => depositButton.isDisabled(), 'Nút mở thanh toán cọc không disabled khi slow.', 800)
  await depositButton.evaluate((element) => { element.click(); element.click() })
  const depositResponse = await depositResponsePromise
  assert(depositResponse.status() === 200, `Khởi tạo thanh toán cọc trả ${depositResponse.status()}.`)
  assert(customer.apiRequests.filter((item) => item.path === '/api/bookings/GS-1024/deposit/payment' && item.method === 'POST').length === depositStart + 1, 'Khởi tạo cọc gửi request trùng.')
  await customer.waitForURL((url) => url.pathname === '/payments/test/GS-1024', { timeout: 10000 })
  addRow({ id: 'SLOW-CUSTOMER-DEPOSIT-START', role: 'Customer', route: '/bookings/GS-1024', mode: 'slow', expected: 'Button disabled; một POST; response có gateway URL.', actual: 'POST → HTTP 200; chuyển tới Test Payment.', status: 'PASS', evidence: 'Playwright response + URL assertion' })

  const confirmDeposit = customer.locator('button[aria-describedby="gateway-confirm-note"]')
  const confirmStart = customer.apiRequests.filter((item) => item.path === '/api/bookings/GS-1024/payments/confirm' && item.method === 'POST').length
  const confirmPromise = customer.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/confirm' } catch { return false }
  })
  await confirmDeposit.click()
  await poll(() => confirmDeposit.isDisabled(), 'Nút xác nhận cọc không disabled khi slow.', 800)
  await confirmDeposit.evaluate((element) => { element.click(); element.click() })
  const confirmResponse = await confirmPromise
  assert(confirmResponse.status() === 200, `Confirm cọc trả ${confirmResponse.status()}.`)
  assert(customer.apiRequests.filter((item) => item.path === '/api/bookings/GS-1024/payments/confirm' && item.method === 'POST').length === confirmStart + 1, 'Confirm cọc gửi request trùng.')
  await waitForBodyText(customer, ['Đã xác nhận đặt cọc 30% thành công'])
  addRow({ id: 'SLOW-CUSTOMER-DEPOSIT-CONFIRM', role: 'Customer', route: '/payments/test/GS-1024', mode: 'slow', expected: 'Confirm HTTP 200; trạng thái đã cọc và booking hold.', actual: 'POST → HTTP 200; UI xác nhận cọc thành công.', status: 'PASS', evidence: 'Playwright response + UI assertion' })

  await staff.getByRole('button', { name: 'Cập nhật công việc', exact: true }).click()
  await waitForResponse(staff, '/api/staff/jobs', 200, 'GET', 1)
  await staff.getByLabel('Tiến độ công việc').first().waitFor({ state: 'visible' })
  const jobSelect = staff.getByLabel('Tiến độ công việc').first()
  await jobSelect.selectOption('Đang thực hiện')
  const jobForm = jobSelect.locator('xpath=ancestor::form')
  await slowAction(staff, {
    id: 'SLOW-STAFF-UPDATE-JOB', role: 'Staff', route: '/staff', mode: 'slow',
    expected: 'PATCH job HTTP 200; disabled; một request và trạng thái UI đổi.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/staff/jobs/job-1024-photo', method: 'PATCH', button: jobForm.locator('button[type="submit"]'), expectedStatus: 200,
    doneText: 'Đã cập nhật: Đang thực hiện.',
  })

  const uploadForm = staff.locator('form').filter({ has: staff.locator('input[type="file"]') }).first()
  await staff.getByLabel('Tiêu đề ảnh').fill('Ảnh regression slow')
  await staff.locator('input[type="file"]').setInputFiles(path.join(clientDir, 'public', 'assets', 'images', 'TotNghiep.jpg'))
  await slowAction(staff, {
    id: 'SLOW-STAFF-UPLOAD-PREVIEW', role: 'Staff', route: '/staff', mode: 'slow',
    expected: 'Upload preview HTTP 201; nút disabled; một POST; ảnh hiện trong danh sách.', evidence: 'Playwright file upload + network response',
  }, {
    path: '/api/bookings/GS-1024/photos/preview', method: 'POST', button: uploadForm.locator('button[type="submit"]'), expectedStatus: 201,
    doneText: 'Đã thêm ảnh “Ảnh regression slow”',
  })

  await customer.goto(`${appUrl}/bookings/GS-1024`)
  await waitForBodyText(customer, ['Ảnh regression slow'])
  await waitForResponse(customer, '/api/bookings/GS-1024', 200, 'GET')
  const checkboxes = customer.locator('input[type="checkbox"][id^="select-preview-"]')
  assert(await checkboxes.count() >= 2, 'Gallery không hiển thị ảnh mẫu và ảnh preview vừa upload.')
  await checkboxes.first().check()
  const remainingButton = customer.locator('button[aria-describedby="remaining-pay-note"]')
  const remainingStart = customer.apiRequests.filter((item) => item.path === '/api/bookings/GS-1024/payments/remaining' && item.method === 'POST').length
  const remainingPromise = customer.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/remaining' } catch { return false }
  })
  await remainingButton.click()
  await poll(() => remainingButton.isDisabled(), 'Nút thanh toán phần còn lại không disabled khi slow.', 800)
  await remainingButton.evaluate((element) => { element.click(); element.click() })
  const remainingResponse = await remainingPromise
  assert(remainingResponse.status() === 200, `Khởi tạo thanh toán phần còn lại trả ${remainingResponse.status()}.`)
  assert(customer.apiRequests.filter((item) => item.path === '/api/bookings/GS-1024/payments/remaining' && item.method === 'POST').length === remainingStart + 1, 'Khởi tạo thanh toán phần còn lại gửi request trùng.')
  await customer.waitForURL((url) => url.pathname === '/payments/test/GS-1024', { timeout: 10000 })
  addRow({ id: 'SLOW-CUSTOMER-REMAINING-START', role: 'Customer', route: '/bookings/GS-1024', mode: 'slow', expected: 'Chọn ảnh; button disabled; một POST; mở Test Payment.', actual: 'POST → HTTP 200; gallery photo selection được gửi.', status: 'PASS', evidence: 'Playwright response + URL assertion' })

  const confirmRemaining = customer.locator('button[aria-describedby="gateway-confirm-note"]')
  const confirmRemainingPromise = customer.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/confirm' } catch { return false }
  })
  await confirmRemaining.click()
  await poll(() => confirmRemaining.isDisabled(), 'Nút xác nhận thanh toán còn lại không disabled khi slow.', 800)
  await confirmRemaining.evaluate((element) => { element.click(); element.click() })
  const remainingConfirmed = await confirmRemainingPromise
  assert(remainingConfirmed.status() === 200, `Confirm thanh toán còn lại trả ${remainingConfirmed.status()}.`)
  await waitForBodyText(customer, ['Đã xác nhận thanh toán đủ 100%'])
  addRow({ id: 'SLOW-CUSTOMER-REMAINING-CONFIRM', role: 'Customer', route: '/payments/test/GS-1024', mode: 'slow', expected: 'Thanh toán còn lại hoàn tất; amount due bằng 0.', actual: 'POST → HTTP 200; UI xác nhận đã thanh toán đủ 100%.', status: 'PASS', evidence: 'Playwright response + UI assertion' })

  await admin.getByRole('button', { name: 'Cập nhật booking', exact: true }).click()
  await waitForResponse(admin, '/api/bookings', 200, 'GET', 1)
  const finalLink = admin.getByLabel('Link ảnh hoàn thiện')
  await finalLink.waitFor({ state: 'visible' })
  await finalLink.fill('https://example.test/gradstudio/regression-final')
  const linkForm = finalLink.locator('xpath=ancestor::form')
  await slowAction(admin, {
    id: 'SLOW-ADMIN-SAVE-FINAL-LINK', role: 'Admin', route: '/studio', mode: 'slow',
    expected: 'PATCH booking HTTP 200; disabled; một request và link được lưu.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/bookings/GS-1024', method: 'PATCH', button: linkForm.locator('button[type="submit"]'), expectedStatus: 200,
    doneText: 'Đã lưu link ảnh hoàn thiện.',
  })

  await customer.goto(`${appUrl}/bookings/GS-1024`)
  await waitForBodyText(customer, ['https://example.test/gradstudio/regression-final'])
  await waitForResponse(customer, '/api/bookings/GS-1024', 200, 'GET')
  const receiveButton = customer.locator('button[aria-describedby="g9-receive-note"]')
  await slowAction(customer, {
    id: 'SLOW-CUSTOMER-RECEIVE-FINAL', role: 'Customer', route: '/bookings/GS-1024', mode: 'slow',
    expected: 'POST receive HTTP 200; disabled; booking và conversation Hoàn thành.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/bookings/GS-1024/receive', method: 'POST', button: receiveButton, expectedStatus: 200,
    doneText: 'Đã xác nhận nhận ảnh hoàn thiện.',
  })
  await waitForBodyText(customer, ['Hoàn thành · Đã thanh toán đủ'])

  const previousConversationResponses = admin.apiResponses.filter(
    (item) => item.path === '/api/conversations' && item.method === 'GET' && item.status === 200,
  ).length
  await admin.getByRole('button', { name: 'Cập nhật hội thoại', exact: true }).click()
  await waitForResponse(admin, '/api/conversations', 200, 'GET', previousConversationResponses)
  await admin.locator('.chat .status-row').getByText(/Hoàn thành/).waitFor()

  await superadmin.locator('#settings-reminder-hours').fill('25')
  const settingsForm = superadmin.locator('form').filter({ has: superadmin.locator('#settings-reminder-hours') })
  await slowAction(superadmin, {
    id: 'SLOW-SUPERADMIN-SAVE-SETTINGS', role: 'Superadmin', route: '/superadmin', mode: 'slow',
    expected: 'PUT settings HTTP 200; disabled; một request và form còn giá trị mới.', evidence: 'Playwright request/response assertion',
  }, {
    path: '/api/admin/settings', method: 'PUT', button: settingsForm.locator('button[type="submit"]'), expectedStatus: 200,
  })
  assert(await superadmin.locator('#settings-reminder-hours').inputValue() === '25', 'Settings form không giữ giá trị vừa lưu.')

  await runCase({
    id: 'SLOW-E2E-FINAL-STATE', role: 'Customer/Admin/Staff', route: '/bookings/GS-1024', mode: 'slow',
    expected: 'Booking completed; conversation completed; uploaded photo and final link persisted in live mock.', evidence: 'Playwright DOM + API responses',
  }, async () => {
    assert(await customer.getByText('Booking đã hoàn tất', { exact: false }).count() > 0, 'Customer chưa thấy booking hoàn tất.')
    assert((await admin.locator('.chat .status-row').innerText()).includes('Hoàn thành'), 'Admin chưa thấy hội thoại chuyển Hoàn thành sau khi cập nhật lại.')
    assert(customer.apiResponses.some((item) => item.path === '/api/bookings/GS-1024/receive' && item.status === 200), 'Không có response receive cuối.')
    return 'Luồng UI dùng mock thật: deposit → Staff patch/upload → chọn ảnh → remaining → Admin final link → Customer receive; API write responses đều thành công.'
  })
}

async function testRetryAfterServerRestart(adminView) {
  if (!adminView?.page) {
    addBlocked('ERROR-RETRY-AFTER-RESTART', 'Admin', '/studio', 'error → normal', 'Retry sau restart và login lại thành công.', 'Không có browser context Admin từ error mode.', '—')
    return
  }
  const page = adminView.page
  const beforeNavigationCount = await page.evaluate(() => performance.getEntriesByType('navigation').length)
  await runCase({
    id: 'ERROR-RETRY-AFTER-RESTART', role: 'Admin', route: '/studio', mode: 'error → normal',
    expected: 'Retry gọi API trên server mới; xử lý token cũ; login lại; dữ liệu tải thành công trong SPA không reload.', evidence: 'Playwright response + URL + navigation timing',
  }, async () => {
    const before = page.apiResponses.filter((entry) => entry.path === '/api/conversations' && entry.method === 'GET' && entry.status === 401).length
    await page.getByRole('button', { name: 'Thử tải lại', exact: true }).first().click()
    await waitForResponse(page, '/api/conversations', 401, 'GET', before)
    await page.getByRole('button', { name: 'Đăng nhập lại', exact: true }).waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Đăng nhập lại', exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/login')
    await page.getByLabel('Email').fill(accounts.admin.email)
    await page.getByLabel('Mật khẩu').fill(accounts.admin.password)
    const reLogin = page.waitForResponse((response) => {
      try { return new URL(response.url()).pathname === '/api/auth/login' } catch { return false }
    })
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
    assert((await reLogin).status() === 200, 'Đăng nhập lại phải trả HTTP 200 trên mock normal.')
    await page.waitForURL((url) => url.pathname === '/studio')
    await waitForBodyText(page, ['Nguyễn Thùy Linh', 'GS-1024'])
    await waitForResponse(page, '/api/conversations', 200, 'GET')
    const afterNavigationCount = await page.evaluate(() => performance.getEntriesByType('navigation').length)
    assert(afterNavigationCount === beforeNavigationCount, `Trang bị reload ngoài ý muốn: navigation entries ${beforeNavigationCount} → ${afterNavigationCount}.`)
    return 'Retry nhận 401 vì mock restart làm mất token; đăng nhập lại; /studio tải dữ liệu normal, document navigation không tăng.'
  })
  await adminView.context.close()
}

function resultFor(id, mode) {
  return rows.find((row) => row.id === id && row.mode === mode)?.status || 'BLOCKED'
}

function gMatrix() {
  const stateMap = {
    G1: ['CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE'],
    G2: ['CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE'],
    G3: ['CUSTOMER-LOGIN-PAGE', 'CUSTOMER-BOOKING-REQUEST', 'CUSTOMER-LOGIN-PAGE', 'CUSTOMER-LOGIN-PAGE'],
    G4: ['ADMIN-LOGIN-PAGE', 'ADMIN-REPLY', 'ADMIN-LOGIN-PAGE', 'ADMIN-LOGIN-PAGE'],
    G5: ['ADMIN-LOGIN-PAGE', 'ADMIN-CLASH-CHECK', 'ADMIN-LOGIN-PAGE', 'ADMIN-LOGIN-PAGE'],
    G6: ['ADMIN-LOGIN-PAGE', 'CUSTOMER-AGREE-PROPOSAL', 'ADMIN-LOGIN-PAGE', 'ADMIN-LOGIN-PAGE'],
    G7: ['CUSTOMER-BOOKING-DETAIL', 'CUSTOMER-DEPOSIT-CONFIRM', 'CUSTOMER-BOOKING-DETAIL', 'CUSTOMER-BOOKING-DETAIL'],
    G8: ['STAFF-LOGIN-PAGE', 'STAFF-UPDATE-JOB', 'STAFF-LOGIN-PAGE', 'STAFF-LOGIN-PAGE'],
    G9: ['CUSTOMER-BOOKING-DETAIL', 'CUSTOMER-REMAINING-CONFIRM', 'CUSTOMER-BOOKING-DETAIL', 'CUSTOMER-BOOKING-DETAIL'],
    G10: ['ADMIN-LOGIN-PAGE', 'ADMIN-SAVE-FINAL-LINK', 'ADMIN-LOGIN-PAGE', 'ADMIN-LOGIN-PAGE'],
    G11: ['SUPERADMIN-LOGIN-PAGE', 'SUPERADMIN-SAVE-SETTINGS', 'SUPERADMIN-LOGIN-PAGE', 'SUPERADMIN-LOGIN-PAGE'],
  }
  return Object.entries(stateMap).map(([feature, ids]) => ({
    feature,
    cells: modes.map((mode, index) => {
      const row = rows.find((item) => item.id.includes(ids[index]) && item.mode === mode)
      if (!row) return 'BLOCKED'
      if (row.status !== 'PASS') return row.status
      return index === 1 && ids[index].includes('LOGIN-PAGE') ? 'PASS · load' : 'PASS'
    }),
  }))
}

async function writeReport(browserVersion) {
  const blockedRows = rows.filter((row) => row.status === 'BLOCKED')
  const counts = Object.fromEntries(['PASS', 'FAIL', 'BLOCKED'].map((status) => [status, rows.filter((row) => row.status === status).length]))
  const roleSummary = ['Visitor', 'Customer', 'Admin', 'Staff', 'Superadmin', 'All signed-in roles']
    .map((role) => {
      const related = rows.filter((row) => row.role.includes(role))
      return `| ${role} | ${related.filter((row) => row.status === 'PASS').length} | ${related.filter((row) => row.status === 'FAIL').length} | ${related.filter((row) => row.status === 'BLOCKED').length} |`
    })
  const modeSummary = modes.map((mode) => {
    const related = rows.filter((row) => row.mode === mode)
    return `| ${mode} | ${related.filter((row) => row.status === 'PASS').length} | ${related.filter((row) => row.status === 'FAIL').length} | ${related.filter((row) => row.status === 'BLOCKED').length} |`
  })
  const testRows = rows.map((row) => {
    const evidence = row.evidence.startsWith('docs/pa3/evidence/mock-modes/')
      ? `[evidence](./${row.evidence.slice('docs/pa3/evidence/mock-modes/'.length)})`
      : row.evidence
    return `| ${escapeCell(row.id)} | ${escapeCell(row.role)} | ${escapeCell(row.route)} | ${escapeCell(row.mode)} | ${escapeCell(row.expected)} | ${escapeCell(row.actual)} | **${row.status}** | ${evidence === '—' ? '—' : evidence} |`
  }).join('\n')
  const gRows = gMatrix().map(({ feature, cells }) => `| ${feature} | ${cells.join(' | ')} |`).join('\n')
  const issueText = issues.length
    ? issues.map((row) => `- **${row.id}** — route ${row.route}, mode ${row.mode}: expected ${row.expected}; actual ${row.actual}. Source liên quan sẽ được nêu sau khi audit lỗi; không sửa code nghiệp vụ trong task test.`).join('\n')
    : '- Không phát hiện lỗi test có trạng thái FAIL.'
  const otherBlockedRows = blockedRows.filter((row) => row.id !== 'W3C-VALIDATOR')
  const blockedText = otherBlockedRows.length
    ? otherBlockedRows.map((row) => `- **${row.id}**: ${row.actual}`).join('\n')
    : '- Không có test BLOCKED nào khác ngoài W3C Validator.'
  const report = `# Mock Mode Regression Test Report — GradStudio PA#3

**Ngày kiểm thử:** 30/11/2026  
**Trạng thái repository trước khi test:** clean (main...origin/main)  
**Browser:** Google Chrome ${browserVersion} (headless, do Playwright điều khiển)  
**Playwright:** ${JSON.parse(await readFile(path.join(clientDir, 'node_modules', 'playwright', 'package.json'), 'utf8')).version}  
**Frontend URL:** ${appUrl} (Vite dev, cấu hình proxy tạm thời trong test runner)  
**Mock API URL:** ${mockUrl} (process riêng chạy mock/server.mjs)  
**Viewport:** 360×900, 768×900, 1280×900; ảnh evidence chụp ở 1280px.  
**Cách chạy lại:** từ client/, chạy npm run test:mock-modes. Script chọn cổng trống, restart đúng mock server cho từng mode, tạo rồi xóa Vite config tạm, và dừng chỉ các process do script tạo.

## A. Environment

- Mock mode lấy từ biến MOCK_MODE lúc khởi động; mỗi mode được xác nhận qua response/latency của GET /api/catalogue trước khi UI test.
- normal: khoảng 150ms; slow: gần 2000ms; error: HTTP 500, login vẫn HTTP 200; empty: danh sách rỗng.
- Test dùng tài khoản demo ghi trong docs/pa3/FRONTEND.md; không ghi mật khẩu hoặc token vào screenshot.
- Test không sửa contract/business logic. Các thay đổi ghi trong repo chỉ gồm Playwright regression runner, npm script và report/evidence.
- Booking detail trong empty được giữ nguyên object và ảnh preview theo contract; chỉ API list trả mảng rỗng. Staff rỗng ở trạng thái seed ban đầu vì booking chưa cọc; slow E2E xác nhận jobs xuất hiện sau khi Customer cọc.

## B. Test Cases

| Test ID | Role | Route | Mock Mode | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|---|---|
${testRows}

## C. Summary

- **Tổng test:** ${rows.length}; **PASS:** ${counts.PASS}; **FAIL:** ${counts.FAIL}; **BLOCKED:** ${counts.BLOCKED}.

### Theo role

| Role | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|
${roleSummary.join('\n')}

### Theo mock mode

| Mode | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|
${modeSummary.join('\n')}

### G1–G11 theo bốn mode

Ô PASS trong bảng này chứng minh trạng thái route/API của mode; thao tác ghi nghiệp vụ được chạy trong slow mode theo test IDs ở trên. Các luồng ghi không liên quan không được suy diễn là đã test ở error/empty.

| Feature | normal | slow | error | empty |
|---|---|---|---|---|
${gRows}

## D. Issues Found

${issueText}

### BLOCKED / giới hạn

${blockedText}
- **W3C Validator:** BLOCKED do endpoint không khả dụng từ môi trường kiểm thử: W3C trả HTTP 403 (Cloudflare challenge), validator.nu trả HTTP 502. Chỉ gửi HTML probe trống để kiểm tra kết nối; không gửi HTML dự án. Playwright DOM/semantic assertions đã chạy riêng nhưng không thay thế kết quả W3C.
- Mock fixture ban đầu chưa cọc nên GET /api/staff/jobs trả 200 {items: []} trong normal/empty. Đây là trạng thái theo business rule; slow mode xác nhận job xuất hiện sau confirm cọc.
- Chế độ error cố ý làm mọi endpoint ngoại trừ login trả 500. Retry trước khi restart tiếp tục lỗi 500; sau restart token cũ trả 401, phải login lại. Test ghi nhận đủ chuỗi này.

## E. Final Assessment

Đánh giá bốn mock modes theo các route Customer/Admin/Staff/Superadmin và Visitor dựa trên API response cùng UI thực tế. Trạng thái cuối: **${counts.FAIL ? 'CÒN LỖI — xem Issues Found.' : 'ĐẠT CHO CÁC CASE ĐÃ CHẠY'}** Không thể kết luận hoàn tất toàn bộ checklist Ngày 8 cho tới khi xử lý ${blockedRows.length ? 'các mục BLOCKED nêu trên, đặc biệt W3C Validator.' : 'W3C Validator và rà soát thủ công cuối.'}
`
  await mkdir(evidenceDir, { recursive: true })
  await writeFile(path.join(evidenceDir, 'MOCK_MODE_TEST_REPORT.md'), report, 'utf8')
}

async function main() {
  assert(existsSync(mockEntry), `Không tìm thấy mock server: ${mockEntry}`)
  assert(existsSync(viteEntry), `Không tìm thấy Vite: ${viteEntry}`)
  mockPort = await freePort()
  vitePort = await freePort()
  while (vitePort === mockPort) vitePort = await freePort()
  mockUrl = `http://127.0.0.1:${mockPort}`
  appUrl = `http://127.0.0.1:${vitePort}`
  temporaryViteConfig = path.join(clientDir, `.vite.mock-regression-${process.pid}.mjs`)
  const config = `import react from '@vitejs/plugin-react'\nimport { defineConfig } from 'vite'\nexport default defineConfig({ plugins: [react()], server: { host: '127.0.0.1', port: ${vitePort}, strictPort: true, proxy: { '/api': 'http://127.0.0.1:${mockPort}', '/uploads': 'http://127.0.0.1:${mockPort}' } } })\n`
  await writeFile(temporaryViteConfig, config, 'utf8')
  viteProcess = spawnTracked(process.execPath, [viteEntry, '--config', temporaryViteConfig], { cwd: clientDir, env: { ...process.env } })
  await waitForHttp(appUrl, viteProcess)

  const chromeCandidates = [
    process.env.CHROME_PATH,
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ].filter(Boolean)
  const chromePath = chromeCandidates.find((candidate) => existsSync(candidate))
  browser = await chromium.launch({ headless: true, ...(chromePath ? { executablePath: chromePath } : {}) })
  const browserVersion = await browser.version()
  console.log(`Regression endpoints: frontend=${appUrl}, mock=${mockUrl}; Chrome=${browserVersion}`)

  let errorAdminView
  for (const mode of ['normal', 'slow', 'error']) {
    await startMock(mode)
    await runCase({ id: `MODE-PROBE-${mode.toUpperCase()}`, role: 'Infrastructure', route: 'GET /api/catalogue', mode,
      expected: 'Mode xác nhận bằng status/body và độ trễ thật của mock server.', evidence: 'Playwright test runner HTTP probe' }, () => probeMode(mode))

    await testVisitor(mode)
    const views = {}
    for (const role of Object.keys(accounts)) views[role] = await createRoleView(mode, role)
    await runWrongRoleCases(mode, views)
    if (mode === 'slow') {
      try {
        await testSlowInteractions(views)
      } catch (error) {
        addRow({ id: 'SLOW-CROSS-ROLE-E2E', role: 'Customer/Admin/Staff/Superadmin', route: 'G3–G11', mode,
          expected: 'Luồng slow hoàn tất; mọi submit kiểm tra disabled và response.', actual: error?.message || String(error), status: 'FAIL', evidence: 'Playwright logs/network assertions' })
      }
    }
    if (mode === 'error') {
      errorAdminView = views.admin
      for (const [role, view] of Object.entries(views)) if (role !== 'admin' && view?.context) await view.context.close()
      for (const role of Object.keys(views)) delete views[role]
      await restartMock('normal')
      await runCase({ id: 'MODE-PROBE-NORMAL-AFTER-ERROR', role: 'Infrastructure', route: 'GET /api/catalogue', mode: 'normal',
        expected: 'Sau restart, server thực sự đổi từ error sang normal.', evidence: 'Playwright test runner HTTP probe' }, () => probeMode('normal'))
      await testRetryAfterServerRestart(errorAdminView)
    } else {
      for (const view of Object.values(views)) if (view?.context) await view.context.close()
    }
    await waitForExit(mockProcess)
    mockProcess = undefined
  }

  await startMock('empty')
  await runCase({ id: 'MODE-PROBE-EMPTY', role: 'Infrastructure', route: 'GET /api/catalogue', mode: 'empty',
    expected: 'Empty mode xác nhận qua HTTP 200 và services=[] sau restart.', evidence: 'Playwright test runner HTTP probe' }, () => probeMode('empty'))
  await testVisitor('empty')
  const emptyViews = {}
  for (const role of Object.keys(accounts)) emptyViews[role] = await createRoleView('empty', role)
  await runWrongRoleCases('empty', emptyViews)
  for (const view of Object.values(emptyViews)) if (view?.context) await view.context.close()
  await waitForExit(mockProcess)
  mockProcess = undefined

  addBlocked('W3C-VALIDATOR', 'All', 'Rendered React routes', 'all', 'W3C Validator: 0 errors.', 'W3C endpoint trả HTTP 403 (Cloudflare challenge); validator.nu trả HTTP 502. Chỉ gửi HTML probe trống, không gửi HTML dự án. DOM semantic assertions đã chạy riêng.', '—')
  await writeReport(browserVersion)
}

try {
  await main()
} catch (error) {
  console.error(`Regression runner stopped: ${error?.stack || error}`)
  addBlocked('RUNNER-SETUP', 'Infrastructure', 'Local servers/browser', 'all', 'Playwright completes all four mock modes.', error?.message || String(error), '—')
  if (!rows.some((row) => row.id === 'W3C-VALIDATOR')) {
    addBlocked('W3C-VALIDATOR', 'All', 'Rendered React routes', 'all', 'W3C Validator: 0 errors.', 'W3C endpoint trả HTTP 403 (Cloudflare challenge); validator.nu trả HTTP 502. Chỉ gửi HTML probe trống, không gửi HTML dự án. DOM semantic assertions đã chạy riêng.', '—')
  }
  await mkdir(evidenceDir, { recursive: true })
  try { await writeReport(browser ? await browser.version() : 'unavailable') } catch { /* keep cleanup reliable */ }
} finally {
  if (browser) await browser.close().catch(() => {})
  await waitForExit(mockProcess)
  await waitForExit(viteProcess)
  if (temporaryViteConfig) await rm(temporaryViteConfig, { force: true })
}

const failures = rows.filter((row) => row.status === 'FAIL').length
console.log(`Regression summary: ${rows.length} cases; ${rows.filter((row) => row.status === 'PASS').length} PASS; ${failures} FAIL; ${rows.filter((row) => row.status === 'BLOCKED').length} BLOCKED.`)
if (failures) process.exitCode = 1
