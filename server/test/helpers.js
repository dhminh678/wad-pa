// Shared test helpers (TN §8.2). Owner: Tuấn. Every test sends real HTTP to the app.
//
//   const app = await startApp()          // { baseUrl, close(), pool } — app.listen(0)
//   await resetDb()                       // drop schema + schema.sql + seed (BCRYPT_ROUNDS=4)
//   const token = await login(app, 'linh')// linh|customer2|thao|mai|tuan|staff3|superadmin
//   const api = client(app, token)        // get/post/put/patch/delete/postForm → { status, body, headers }
//   const rows = await sql(app, 'SELECT …', [params])  // arrange state directly (tests only)
//
// npm test WIPES the database in DATABASE_URL: point it at an empty test database
// (locally: gradstudio_test). Test-only values (JWT_SECRET, VNP_HASH_SECRET, …) are
// generated here at random; they are not secrets.
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const TEST_APP_NOW = '2026-10-23T14:00:00+07:00'

const TEST_ENV = Object.freeze({
  JWT_EXPIRES_IN: '8h',
  BCRYPT_ROUNDS: '4',
  CORS_ORIGIN: '',
  MAX_UPLOAD_BYTES: '10485760',
  APP_NOW: TEST_APP_NOW,
  PAYMENT_TTL_MINUTES: '15',
  VNP_TMN_CODE: 'GSTEST01',
  VNP_URL: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
  VNP_RETURN_URL: 'http://localhost:4173/thanh-toan/ket-qua',
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: '2525',
  SMTP_USER: '',
  SMTP_PASS: '',
  MAIL_FROM: 'GradStudio <no-reply@gradstudio.test>',
  STUDIO_NAME: 'GradStudio',
  STUDIO_ADDRESS: 'TP. Hồ Chí Minh',
  REMINDER_INTERVAL_SECONDS: '0',
})

let modules = null
let openApps = 0

// env: extra variables for this test file (e.g. { SMTP_PORT: '2526' }). The configuration is
// read once per process (node --test runs each file in its own process), so pass them to the
// first startApp() call of the file.
export async function startApp({ env = {} } = {}) {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must point to an empty test database')
  if (!modules) {
    Object.assign(process.env, TEST_ENV, {
      JWT_SECRET: randomBytes(32).toString('hex'),
      VNP_HASH_SECRET: randomBytes(32).toString('hex').toUpperCase(),
      UPLOAD_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'gradstudio-uploads-')),
    }, env)
    const [{ createApp }, { pool }, { seed }] = await Promise.all([
      import('../src/app.js'),
      import('../src/db/pool.js'),
      import('../src/db/seed.js'),
    ])
    modules = { createApp, pool, seed, poolEnded: false }
  }
  if (modules.poolEnded) throw new Error('startApp() after the last close(): use one app per test file')

  const server = await new Promise((resolve, reject) => {
    const listening = modules.createApp().listen(0, '127.0.0.1', (error) => (error ? reject(error) : resolve(listening)))
  })
  openApps++
  let closed = false

  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    pool: modules.pool,
    async close() {
      if (closed) return
      closed = true
      await new Promise((resolve) => {
        server.close(() => resolve())
        server.closeAllConnections()
      })
      openApps--
      if (openApps === 0) {
        modules.poolEnded = true
        await modules.pool.end()
      }
    },
  }
}

export async function resetDb() {
  if (!modules) throw new Error('call startApp() before resetDb()')
  await modules.seed({ pool: modules.pool })
}

export async function login(app, name) {
  const { DEMO_ACCOUNTS } = await import('../src/db/seedData.js')
  const account = DEMO_ACCOUNTS[name]
  if (!account) throw new Error(`unknown demo account "${name}"`)
  const response = await client(app).post('/api/auth/login', { email: account.email, password: account.password })
  if (response.status !== 200 || typeof response.body?.token !== 'string') {
    throw new Error(`login(${name}) answered ${response.status}: ${JSON.stringify(response.body)}`)
  }
  return response.body.token
}

async function readBody(response) {
  const type = response.headers.get('content-type') || ''
  if (type.includes('application/json')) {
    const text = await response.text()
    try { return JSON.parse(text) } catch { return text }
  }
  if (type.startsWith('text/')) return response.text()
  const buffer = Buffer.from(await response.arrayBuffer())
  return buffer.length ? buffer : null
}

export function client(app, token) {
  const send = async (method, urlPath, { json, raw, form, headers = {} } = {}) => {
    const finalHeaders = { ...headers }
    if (token && !('authorization' in Object.fromEntries(Object.keys(finalHeaders).map((key) => [key.toLowerCase(), 1])))) {
      finalHeaders.Authorization = `Bearer ${token}`
    }
    let body
    if (form) body = form
    else if (raw !== undefined) body = raw
    else if (json !== undefined) {
      body = JSON.stringify(json)
      finalHeaders['Content-Type'] ??= 'application/json'
    }
    const response = await fetch(`${app.baseUrl}${urlPath}`, { method, headers: finalHeaders, body, redirect: 'manual' })
    return { status: response.status, body: await readBody(response), headers: Object.fromEntries(response.headers) }
  }

  return {
    get: (urlPath, options = {}) => send('GET', urlPath, options),
    delete: (urlPath, options = {}) => send('DELETE', urlPath, options),
    post: (urlPath, json, options = {}) => send('POST', urlPath, { ...options, json }),
    put: (urlPath, json, options = {}) => send('PUT', urlPath, { ...options, json }),
    patch: (urlPath, json, options = {}) => send('PATCH', urlPath, { ...options, json }),
    // Raw body (e.g. broken JSON): client.send('POST', '/api/x', { raw: '{', headers: {...} })
    send: (method, urlPath, options = {}) => send(method, urlPath, options),
    // fields: FormData, or { title: 'x', file: { data: Buffer, filename: 'a.jpg', type: 'image/jpeg' } }
    postForm: (urlPath, fields, options = {}) => {
      let form = fields
      if (!(fields instanceof FormData)) {
        form = new FormData()
        for (const [key, value] of Object.entries(fields)) {
          if (value && typeof value === 'object' && 'data' in value) {
            form.append(key, new Blob([value.data], { type: value.type || 'application/octet-stream' }), value.filename || 'file')
          } else {
            form.append(key, String(value))
          }
        }
      }
      return send('POST', urlPath, { ...options, form })
    },
  }
}

export async function sql(app, text, params = []) {
  const { rows } = await app.pool.query(text, params)
  return rows
}
