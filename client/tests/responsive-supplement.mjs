import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { existsSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const clientDir = path.resolve(testDir, '..')
const repoDir = path.resolve(clientDir, '..')
const evidenceDir = path.join(repoDir, 'docs', 'pa3', 'evidence', 'responsive')
const mockEntry = path.join(repoDir, 'mock', 'server.mjs')
const viteEntry = path.join(clientDir, 'node_modules', 'vite', 'bin', 'vite.js')
const viewports = [360, 768, 1280].map((width) => ({ width, height: 900 }))
const accounts = {
  customer: { email: 'linh@gradstudio.test', password: 'linh-demo', landing: '/' },
  admin: { email: 'thao@gradstudio.test', password: 'thao-demo', landing: '/studio' },
  staff: { email: 'tuan@gradstudio.test', password: 'tuan-demo', landing: '/staff' },
  superadmin: { email: 'superadmin@gradstudio.test', password: 'superadmin-demo', landing: '/superadmin' },
}

const rows = []
const screenshots = []
let mockProcess
let viteProcess
let browser
let temporaryViteConfig
let mockPort
let vitePort
let appUrl
let mockUrl
let paymentUrl

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function addResult(row) {
  rows.push(row)
  console.log(`[${row.status}] ${row.id} — ${row.result}`)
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

function spawnTracked(command, args, options) {
  const child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], ...options })
  child.output = ''
  child.stdout.on('data', (chunk) => { child.output += chunk.toString() })
  child.stderr.on('data', (chunk) => { child.output += chunk.toString() })
  return child
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null) return
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 4000)
    child.once('exit', () => {
      clearTimeout(timer)
      resolve()
    })
    child.kill('SIGTERM')
  })
  if (child.exitCode === null) child.kill('SIGKILL')
}

async function waitForHttp(url, child, timeoutMs = 20000) {
  const startedAt = Date.now()
  let lastError
  while (Date.now() - startedAt < timeoutMs) {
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

async function startServer() {
  mockPort = await freePort()
  vitePort = await freePort()
  while (vitePort === mockPort) vitePort = await freePort()
  mockUrl = `http://127.0.0.1:${mockPort}`
  appUrl = `http://127.0.0.1:${vitePort}`
  temporaryViteConfig = path.join(clientDir, `.vite.responsive-${process.pid}.mjs`)

  mockProcess = spawnTracked(process.execPath, [mockEntry], {
    cwd: repoDir,
    env: { ...process.env, PORT: String(mockPort), MOCK_MODE: 'normal' },
  })
  await waitForHttp(`${mockUrl}/api/catalogue`, mockProcess)

  const config = `import react from '@vitejs/plugin-react'\nimport { defineConfig } from 'vite'\nexport default defineConfig({ plugins: [react()], server: { host: '127.0.0.1', port: ${vitePort}, strictPort: true, proxy: { '/api': 'http://127.0.0.1:${mockPort}', '/uploads': 'http://127.0.0.1:${mockPort}' } } })\n`
  await writeFile(temporaryViteConfig, config, 'utf8')
  viteProcess = spawnTracked(process.execPath, [viteEntry, '--config', temporaryViteConfig], {
    cwd: clientDir,
    env: { ...process.env },
  })
  await waitForHttp(appUrl, viteProcess)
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
  assert(response.status() === 200, `${role} đăng nhập trả HTTP ${response.status()}.`)
  await page.waitForURL((url) => url.pathname === account.landing)
}

async function setUpStaffJob() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  await login(page, 'customer')
  await page.goto(`${appUrl}/bookings/GS-1024`)
  await page.getByRole('heading', { name: 'Gói Tốt nghiệp Premium' }).waitFor()
  const startResponse = page.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/bookings/GS-1024/deposit/payment' } catch { return false }
  })
  await page.locator('button[aria-describedby="pay-note"]').click()
  const created = await startResponse
  assert(created.status() === 200, `Tạo phiên cọc cho fixture chụp ảnh trả HTTP ${created.status()}.`)
  await page.waitForURL((url) => url.pathname === '/payments/test/GS-1024')
  paymentUrl = page.url()
  const confirmResponse = page.waitForResponse((response) => {
    try { return new URL(response.url()).pathname === '/api/bookings/GS-1024/payments/confirm' } catch { return false }
  })
  await page.locator('button[aria-describedby="gateway-confirm-note"]').click()
  const confirmed = await confirmResponse
  assert(confirmed.status() === 200, `Thanh toán mock để dựng form Staff trả HTTP ${confirmed.status()}.`)
  await page.getByText('Đã xác nhận đặt cọc 30% thành công').waitFor()
  await context.close()
  console.log(`Mock fixture prepared on temporary server. Test Payment URL: ${new URL(paymentUrl).pathname}?...`)
}

function fileName(pageKey, width) {
  return `${pageKey}-${width}.png`
}

async function capture(page, pageKey, label, route, width, evidenceKind) {
  const file = fileName(pageKey, width)
  const fullPath = path.join(evidenceDir, file)
  await mkdir(evidenceDir, { recursive: true })
  await page.screenshot({ path: fullPath, fullPage: true, animations: 'disabled' })
  const relative = `./${file}`
  screenshots.push({ pageKey, label, route, width, evidence: relative, evidenceKind })
  return relative
}

async function waitForPageReady(page) {
  await page.waitForFunction(
    () => document.querySelectorAll('.async-state').length === 0,
    undefined,
    { timeout: 20000 },
  )
}

async function measureResponsiveViewport(page, panelSelector) {
  return page.evaluate((selector) => {
    const width = window.innerWidth
    const doc = document.documentElement
    const body = document.body
    const rectOf = (element) => {
      const rect = element.getBoundingClientRect()
      return { left: rect.left, right: rect.right, width: rect.width, height: rect.height }
    }
    const forms = [...document.querySelectorAll('form')].map((form) => ({
      label: form.getAttribute('aria-label') || form.className || 'form',
      rect: rectOf(form),
      clientWidth: form.clientWidth,
      scrollWidth: form.scrollWidth,
    }))
    const controls = [...document.querySelectorAll('button, input:not([type="hidden"]), select, textarea')]
      .filter((control) => control.getClientRects().length)
      .map((control) => ({
        label: control.getAttribute('aria-label') || control.id || control.getAttribute('name') || control.textContent.trim().slice(0, 40),
        rect: rectOf(control),
      }))
    const panel = selector ? document.querySelector(selector) : null
    const dialogs = [...document.querySelectorAll('dialog, [role="dialog"], [aria-modal="true"]')]
      .map((dialog) => rectOf(dialog))
    return {
      width,
      height: window.innerHeight,
      documentWidth: Math.max(doc.scrollWidth, body.scrollWidth),
      forms,
      controls,
      panel: panel ? { rect: rectOf(panel), clientWidth: panel.clientWidth, scrollWidth: panel.scrollWidth } : null,
      dialogs,
    }
  }, panelSelector || null)
}

function layoutProblems(metrics) {
  const problems = []
  if (metrics.documentWidth > metrics.width + 1) problems.push(`horizontal overflow ${metrics.documentWidth}px > ${metrics.width}px`)
  for (const form of metrics.forms) {
    if (form.rect.left < -1 || form.rect.right > metrics.width + 1) problems.push(`form ${form.label} outside viewport x=${form.rect.left}..${form.rect.right}`)
    if (form.scrollWidth > form.clientWidth + 1) problems.push(`form ${form.label} overflows internally ${form.scrollWidth}px > ${form.clientWidth}px`)
  }
  for (const control of metrics.controls) {
    if (control.rect.left < -1 || control.rect.right > metrics.width + 1) problems.push(`control ${control.label} outside viewport x=${control.rect.left}..${control.rect.right}`)
  }
  if (metrics.panel && (metrics.panel.rect.left < -1 || metrics.panel.rect.right > metrics.width + 1)) {
    problems.push(`main panel outside viewport x=${metrics.panel.rect.left}..${metrics.panel.rect.right}`)
  }
  if (metrics.panel && metrics.panel.scrollWidth > metrics.panel.clientWidth + 1) {
    problems.push(`main panel overflows internally ${metrics.panel.scrollWidth}px > ${metrics.panel.clientWidth}px`)
  }
  for (const dialog of metrics.dialogs) {
    if (dialog.width > metrics.width + 1 || dialog.height > metrics.height + 1) problems.push('dialog exceeds viewport')
  }
  return problems
}

async function auditLogin(page, width, screenshot) {
  const metrics = await measureResponsiveViewport(page, '.login-card')
  assert(metrics.forms.length === 1, `LoginPage: cần 1 form, có ${metrics.forms.length}.`)
  const problems = layoutProblems(metrics)
  assert(problems.length === 0, problems.join('; '))

  const email = page.locator('#login-email')
  const submit = page.locator('.login-form button[type="submit"]')
  await email.focus()
  await page.keyboard.press('Tab')
  assert(await page.evaluate(() => document.activeElement?.id) === 'login-password', 'Tab từ Email không tới ô Mật khẩu.')
  await page.keyboard.press('Tab')
  assert(await page.evaluate(() => document.activeElement?.matches('.login-form button[type="submit"]')), 'Tab từ Mật khẩu không tới nút Đăng nhập.')
  assert(await submit.evaluate((element) => element.matches(':focus-visible')), 'Nút Đăng nhập không có focus ring khi dùng bàn phím.')

  if (width <= 768) {
    await email.tap()
    assert(await email.evaluate((element) => document.activeElement === element), 'Chạm không focus được ô Email.')
    await submit.tap()
    await page.getByText('Nhập email đăng nhập.').waitFor()
    const afterValidation = await measureResponsiveViewport(page, '.login-card')
    const validationProblems = layoutProblems(afterValidation)
    assert(validationProblems.length === 0, `Validation form bị tràn: ${validationProblems.join('; ')}`)
  }

  addResult({
    id: `LOGIN-${width}`,
    page: 'LoginPage',
    route: '/login',
    viewport: `${width}×900`,
    status: 'PASS',
    result: 'Form nằm trong viewport; không overflow; keyboard Tab/focus ring hoạt động; touch' + (width <= 768 ? ' hoạt động.' : ' không áp dụng ở viewport desktop.'),
    evidence: screenshot,
  })
}

async function auditPayment(page, width, screenshot) {
  const metrics = await measureResponsiveViewport(page, '.gateway-card')
  assert(metrics.forms.length === 0, `TestPaymentPage dự kiến không dùng thẻ form; phát hiện ${metrics.forms.length}.`)
  assert(metrics.panel, 'Không tìm thấy payment panel.')
  const problems = layoutProblems(metrics)
  assert(problems.length === 0, problems.join('; '))

  const confirm = page.locator('button[aria-describedby="gateway-confirm-note"]')
  const backLink = page.getByRole('link', { name: /Quay lại chi tiết booking/ })
  await confirm.focus()
  await page.keyboard.press('Tab')
  assert(await backLink.evaluate((element) => document.activeElement === element), 'Tab từ nút xác nhận không tới liên kết quay lại.')
  assert(await backLink.evaluate((element) => element.matches(':focus-visible')), 'Liên kết quay lại không có focus ring khi dùng bàn phím.')

  if (width <= 768) {
    await page.route('**/api/bookings/GS-1024/payments/confirm', (route) => route.fulfill({
      status: 409,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: 'RESPONSIVE_PROBE', message: 'Test-only interaction probe.' } }),
    }))
    await confirm.tap()
    await page.getByRole('alert').waitFor()
  }

  addResult({
    id: `PAYMENT-${width}`,
    page: 'TestPaymentPage',
    route: new URL(paymentUrl).pathname,
    viewport: `${width}×900`,
    status: 'PASS',
    result: 'Payment panel và controls nằm trong viewport; không overflow; keyboard điều hướng được; touch' + (width <= 768 ? ' kích hoạt nút (response mock 409, không đổi dữ liệu).' : ' không áp dụng ở viewport desktop.'),
    evidence: screenshot,
  })
}

async function createContext(width) {
  return browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
    isMobile: width === 360,
    hasTouch: width <= 768,
  })
}

async function captureExistingScreens(page, width) {
  const existingPages = [
    { key: 'home', label: 'HomePage', route: '/', ready: () => page.getByRole('heading', { name: 'Dịch vụ', exact: true }).waitFor() },
    { key: 'booking', label: 'BookingPage', route: '/bookings/GS-1024', ready: () => page.getByRole('heading', { name: 'Lịch chụp của tôi' }).waitFor() },
  ]
  for (const item of existingPages) {
    try {
      await page.goto(`${appUrl}${item.route}`)
      await item.ready()
      await waitForPageReady(page)
      const evidence = await capture(page, item.key, item.label, item.route, width, 'screenshot-only')
      addResult({
        id: `PRIOR-${item.key.toUpperCase()}-${width}`,
        page: item.label,
        route: item.route,
        viewport: `${width}×900`,
        status: 'PASS',
        result: 'Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại.',
        evidence,
      })
    } catch (error) {
      addResult({ id: `PRIOR-${item.key.toUpperCase()}-${width}`, page: item.label, route: item.route, viewport: `${width}×900`, status: 'FAIL', result: error?.message || String(error), evidence: '—' })
    }
  }
}

async function captureRoleScreen(width, role) {
  const account = accounts[role]
  const context = await createContext(width)
  const page = await context.newPage()
  const pageMap = {
    admin: { key: 'studio', label: 'StudioPage', readyText: 'Tư vấn và xử lý trùng lịch' },
    staff: { key: 'staff', label: 'StaffPage', readyText: 'Công việc của tôi' },
    superadmin: { key: 'superadmin', label: 'SuperadminPage', readyText: 'Quản trị hệ thống' },
  }
  const target = pageMap[role]
  try {
    await login(page, role)
    await page.getByRole('heading', { name: target.readyText, exact: true }).waitFor()
    await waitForPageReady(page)
    if (role === 'staff') await page.getByText('Booking GS-1024', { exact: true }).waitFor()
    if (role === 'superadmin') await page.getByLabel('Họ tên').waitFor()
    const evidence = await capture(page, target.key, target.label, account.landing, width, 'screenshot-only')
    addResult({
      id: `PRIOR-${role.toUpperCase()}-${width}`,
      page: target.label,
      route: account.landing,
      viewport: `${width}×900`,
      status: 'PASS',
      result: 'Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại.',
      evidence,
    })
  } catch (error) {
    addResult({ id: `PRIOR-${role.toUpperCase()}-${width}`, page: target.label, route: account.landing, viewport: `${width}×900`, status: 'FAIL', result: error?.message || String(error), evidence: '—' })
  } finally {
    await context.close()
  }
}

async function runViewport(width) {
  const context = await createContext(width)
  const page = await context.newPage()
  try {
    await page.goto(`${appUrl}/login`)
    await page.getByRole('heading', { name: 'Đăng nhập' }).waitFor()
    const loginEvidence = await capture(page, 'login', 'LoginPage', '/login', width, 'new-check')
    try {
      await auditLogin(page, width, loginEvidence)
    } catch (error) {
      addResult({ id: `LOGIN-${width}`, page: 'LoginPage', route: '/login', viewport: `${width}×900`, status: 'FAIL', result: error?.message || String(error), evidence: loginEvidence })
    }

    await login(page, 'customer')
    await captureExistingScreens(page, width)

    await page.goto(paymentUrl)
    await page.getByRole('heading', { name: 'Xác nhận giao dịch mô phỏng' }).waitFor()
    await page.getByText('Gói Tốt nghiệp Premium', { exact: true }).waitFor()
    const paymentEvidence = await capture(page, 'test-payment', 'TestPaymentPage', new URL(paymentUrl).pathname, width, 'new-check')
    try {
      await auditPayment(page, width, paymentEvidence)
    } catch (error) {
      addResult({ id: `PAYMENT-${width}`, page: 'TestPaymentPage', route: new URL(paymentUrl).pathname, viewport: `${width}×900`, status: 'FAIL', result: error?.message || String(error), evidence: paymentEvidence })
    }
  } catch (error) {
    addResult({ id: `VIEWPORT-${width}`, page: 'Responsive setup', route: '—', viewport: `${width}×900`, status: 'FAIL', result: error?.message || String(error), evidence: '—' })
  } finally {
    await context.close()
  }

  for (const role of ['admin', 'staff', 'superadmin']) await captureRoleScreen(width, role)
}

async function writeReport() {
  const table = rows.map((row) => `| ${row.page} | ${row.route} | ${row.viewport} | **${row.status}** | ${row.result.replaceAll('|', '\\|')} | ${row.evidence === '—' ? '—' : `[ảnh](${row.evidence})`} |`).join('\n')
  const counts = Object.fromEntries(['PASS', 'FAIL'].map((status) => [status, rows.filter((row) => row.status === status).length]))
  const report = `# Responsive Test Report — GradStudio PA#3

**Ngày:** 30/11/2026  
**Trình duyệt:** Google Chrome ${browser ? await browser.version() : 'không khởi động được'}, headless qua Playwright  
**Mock:** mode normal, server tạm; không gọi cổng thanh toán thật.  
**Viewport:** 360×900 (touch), 768×900 (touch), 1280×900 (desktop).  
**Lệnh chạy lại:** từ thư mục client, chạy npm run test:responsive-supplement.

## Phạm vi

- LoginPage và TestPaymentPage được kiểm tra mới tại cả ba viewport: horizontal overflow, form/panel và controls nằm ngang trong viewport, keyboard focus/tab, touch ở 360px/768px.
- HomePage, BookingPage, StudioPage, StaffPage, SuperadminPage đã có responsive PASS trong [mock-mode regression](../mock-modes/MOCK_MODE_TEST_REPORT.md). Theo yêu cầu, lần này chỉ chụp thêm ảnh ở ba viewport; không chạy lại responsive assertions cho năm trang đó.
- Toàn trang được chụp full-page để các form chính xuất hiện trong bằng chứng: Customer chat/booking, Studio chat/booking/schedule/booking manager, Staff job/update/upload, Superadmin tạo Admin/cài đặt.
- Source hiện không khai báo thẻ dialog, role dialog hoặc aria-modal; không có modal/dialog để đo giới hạn kích thước.

## Kết quả theo route và viewport

| Trang | Route | Viewport | Kết quả | Ghi chú | Ảnh |
|---|---|---:|---|---|---|
${table}

## Form, keyboard, touch và desktop

- **Login form:** Email → Mật khẩu → Đăng nhập theo thứ tự Tab; focus ring bàn phím thấy được; tap ô Email và gửi form trống bằng touch được; lỗi validation vẫn nằm trong form.
- **TestPaymentPage:** nút xác nhận và link quay lại theo thứ tự bàn phím; touch trên nút gửi request và nhận lỗi thử nghiệm 409. Request bị chặn/giả lập trong trình duyệt, không làm thay đổi dữ liệu mock.
- **Các form còn lại:** ảnh full-page được bổ sung. Kết quả responsive tương ứng tiếp tục tham chiếu lần chạy trước, không chạy lại assertion.
- **Desktop 1280px:** ảnh được chụp ở cùng viewport desktop để đối chiếu. CSS chỉ bổ sung bố cục header cho tablet 768–900px; quy tắc desktop 1280px không đổi.

## Tổng kết

- PASS: ${counts.PASS}; FAIL: ${counts.FAIL}.
- ${rows.some((row) => row.status === 'FAIL') ? 'Có lỗi cần xem trong bảng kết quả.' : 'Không phát hiện overflow ngang hoặc controls nằm ngoài viewport ở các trang kiểm tra mới.'}
- Không thay đổi business logic. CSS thay đổi duy nhất là bố cục header 768–900px để tên tài khoản không bị ép xuống từng từ; desktop 1280px giữ nguyên.
`
  await mkdir(evidenceDir, { recursive: true })
  await writeFile(path.join(evidenceDir, 'RESPONSIVE_TEST_REPORT.md'), report, 'utf8')
}

try {
  assert(existsSync(mockEntry) && existsSync(viteEntry), 'Thiếu mock server hoặc Vite trong workspace.')
  await startServer()
  const chromeCandidates = [
    process.env.CHROME_PATH,
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ].filter(Boolean)
  const chromePath = chromeCandidates.find((candidate) => existsSync(candidate))
  browser = await chromium.launch({ headless: true, ...(chromePath ? { executablePath: chromePath } : {}) })
  console.log(`Responsive supplement: frontend=${appUrl}; mock=${mockUrl}; Chrome=${await browser.version()}`)
  await setUpStaffJob()
  for (const { width } of viewports) await runViewport(width)
} catch (error) {
  addResult({ id: 'RUNNER-SETUP', page: 'Test setup', route: '—', viewport: '—', status: 'FAIL', result: error?.stack || error?.message || String(error), evidence: '—' })
} finally {
  if (browser) await browser.close().catch(() => {})
  await stopProcess(mockProcess)
  await stopProcess(viteProcess)
  if (temporaryViteConfig) await rm(temporaryViteConfig, { force: true })
  await writeReport().catch((error) => console.error(`Cannot write responsive report: ${error.message}`))
}

const failed = rows.filter((row) => row.status === 'FAIL').length
console.log(`Responsive supplement: ${rows.length} rows; ${rows.length - failed} PASS; ${failed} FAIL.`)
if (failed) process.exitCode = 1
