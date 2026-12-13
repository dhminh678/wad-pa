// S1 — request data never becomes SQL text (TN §3, §6). Every surface that reaches the database
// with client data: login fields, every path id, and the list filters ?status= / ?sort=.
// Each test also makes a successful request, and checks afterwards that no table was changed.
import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'

const PAYLOADS = [
  "GS-1001' OR '1'='1",
  "GS-1001'; DROP TABLE users; --",
  '1 OR 1=1',
  'GS-1001")--',
]
const enc = encodeURIComponent

let app

before(async () => { app = await startApp() })
beforeEach(async () => { await resetDb() })
after(async () => { await app?.close() })

async function tableCounts() {
  const [row] = await sql(app, `SELECT
    (SELECT count(*)::int FROM users) AS users,
    (SELECT count(*)::int FROM bookings) AS bookings,
    (SELECT count(*)::int FROM photos) AS photos,
    (SELECT count(*)::int FROM payments) AS payments,
    (SELECT count(*)::int FROM jobs) AS jobs,
    (SELECT count(*)::int FROM messages) AS messages`)
  return row
}

function assertRefused(response, label) {
  assert.notEqual(response.status, 500, `${label}: 500 ${JSON.stringify(response.body)}`)
  assert.equal(response.status, 400, `${label}: ${response.status} ${JSON.stringify(response.body)}`)
  assert.equal(response.body?.error?.code, 'VALIDATION_ERROR', label)
  assert.doesNotMatch(JSON.stringify(response.body), /syntax|postgres|relation|select |stack/i, `${label}: leaks database detail`)
}

test('S1 login treats SQL text as a plain value: no sign-in, no 500, users table intact', async () => {
  const before = await tableCounts()
  const api = client(app)
  const wrong = await api.post('/api/auth/login', { email: 'linh@gradstudio.test', password: 'wrong-password' })
  assert.equal(wrong.status, 401)

  // Valid e-mail shapes that carry SQL text reach the parameterised query and simply match no one.
  // o'brien has one unbalanced quote: a query built by joining strings breaks on it (500).
  for (const email of ["o'brien@gradstudio.test", "linh'--@gradstudio.test", "a'||'1@gradstudio.test", 'linh@gradstudio.test']) {
    for (const password of ["' OR '1'='1", "'; DROP TABLE users; --"]) {
      const response = await api.post('/api/auth/login', { email, password })
      assert.notEqual(response.status, 500, `${email}: 500`)
      assert.ok([400, 401].includes(response.status), `${email}: ${response.status}`)
      assert.equal(response.body.token, undefined, `${email}: got a token`)
      if (response.status === 401) assert.deepEqual(response.body, wrong.body)
    }
  }

  const ok = await api.post('/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo' })
  assert.equal(ok.status, 200)
  assert.equal(typeof ok.body.token, 'string')
  assert.deepEqual(await tableCounts(), before)
})

test('S1 every path id refuses quotes, spaces and SQL text with 400 before any query', async () => {
  const customer2 = client(app, await login(app, 'customer2'))
  const admin = client(app, await login(app, 'thao'))
  const tuan = client(app, await login(app, 'tuan'))
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)])

  const okBooking = await customer2.get('/api/bookings/GS-1001')
  assert.equal(okBooking.status, 200, JSON.stringify(okBooking.body))
  assert.equal(okBooking.body.id, 'GS-1001')
  const okJobs = await tuan.get('/api/staff/jobs')
  assert.equal(okJobs.status, 200)
  const before = await tableCounts()

  for (const payload of PAYLOADS) {
    const id = enc(payload)
    const calls = [
      ['GET /api/bookings/:id', customer2.get(`/api/bookings/${id}`)],
      ['PATCH /api/bookings/:id', admin.patch(`/api/bookings/${id}`, { room: 'Phòng A' })],
      ['POST /api/conversations/:id/messages', customer2.post(`/api/conversations/${id}/messages`, { text: 'Xin chào' })],
      ['POST /api/conversations/:id/proposal', admin.post(`/api/conversations/${id}/proposal`, {})],
      ['POST /api/bookings/:id/deposit/payment', customer2.post(`/api/bookings/${id}/deposit/payment`, {})],
      ['POST /api/bookings/:id/payments/confirm', customer2.post(`/api/bookings/${id}/payments/confirm`, { params: {} })],
      ['POST /api/bookings/:id/receive', customer2.post(`/api/bookings/${id}/receive`, {})],
      ['PUT /api/bookings/:id/selection', customer2.put(`/api/bookings/${id}/selection`, { selectedPhotoIds: ['photo-1001-1'] })],
      ['POST /api/bookings/:id/payments/remaining', customer2.post(`/api/bookings/${id}/payments/remaining`, {})],
      ['PATCH /api/staff/jobs/:id', tuan.patch(`/api/staff/jobs/${id}`, { status: 'Đang làm' })],
      ['POST /api/bookings/:id/photos/preview', tuan.postForm(`/api/bookings/${id}/photos/preview`, { title: 'x', file: { data: jpeg, filename: 'a.jpg', type: 'image/jpeg' } })],
      ['GET /api/bookings/:id/photos/:photoId/file (id)', customer2.get(`/api/bookings/${id}/photos/photo-1001-1/file`)],
      ['GET /api/bookings/:id/photos/:photoId/file (photoId)', customer2.get(`/api/bookings/GS-1001/photos/${id}/file`)],
    ]
    for (const [label, pending] of calls) assertRefused(await pending, `${label} with ${payload}`)
  }

  // An id longer than 64 characters is refused the same way.
  assertRefused(await customer2.get(`/api/bookings/${'A'.repeat(65)}`), 'GET /api/bookings/:id with 65 characters')
  assert.deepEqual(await tableCounts(), before)
  assert.equal((await customer2.get('/api/bookings/GS-1001')).status, 200)
})

test('S1 ?status= and ?sort= accept only listed values: SQL text gives 400, never 500 or extra rows', async () => {
  const customer2 = client(app, await login(app, 'customer2'))
  const admin = client(app, await login(app, 'thao'))
  const before = await tableCounts()

  const ok = await customer2.get(`/api/bookings?status=${enc('Đã đặt lịch')}&sort=-date`)
  assert.equal(ok.status, 200, JSON.stringify(ok.body))
  assert.ok(ok.body.items.length >= 1)
  assert.ok(ok.body.items.every((item) => item.status === 'Đã đặt lịch'))
  const own = await customer2.get('/api/bookings')
  assert.equal(own.status, 200)
  assert.deepEqual(own.body.items.map((item) => item.id).sort(), ['GS-1001', 'GS-1002', 'GS-1003'])
  assert.equal((await admin.get(`/api/conversations?status=${enc('Đã chốt lịch')}`)).status, 200)

  const lists = [
    ['GET /api/bookings ?status=', (v) => customer2.get(`/api/bookings?status=${enc(v)}`)],
    ['GET /api/bookings ?sort=', (v) => customer2.get(`/api/bookings?sort=${enc(v)}`)],
    ['GET /api/conversations ?status=', (v) => admin.get(`/api/conversations?status=${enc(v)}`)],
  ]
  const values = [
    "Đã đặt lịch' OR '1'='1",
    "'; DROP TABLE users; --",
    'date; DROP TABLE bookings',
    'created_at',
    '1',
  ]
  for (const [label, call] of lists) {
    for (const value of values) assertRefused(await call(value), `${label}${value}`)
  }
  // Operator objects and repeated keys are not plain strings.
  assertRefused(await customer2.get('/api/bookings?status[$ne]=x'), '?status[$ne]=x')
  assertRefused(await customer2.get('/api/bookings?sort=date&sort=-date'), 'repeated ?sort=')

  assert.deepEqual(await tableCounts(), before)
})
