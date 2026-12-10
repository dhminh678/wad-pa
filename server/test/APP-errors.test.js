// APP — one error shape for the whole app (rubric criterion 1 and the "Khác" row of TN §3):
// unknown route → 404, broken JSON → 400, body over 100 KB → 413, no X-Powered-By,
// every protected prefix → 401 without a token. Shipped with the scaffold (infrastructure).
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, startApp } from './helpers.js'

let app
before(async () => { app = await startApp() })
after(async () => { await app?.close() })

const isErrorShape = (body, code) => {
  assert.equal(typeof body, 'object')
  assert.deepEqual(Object.keys(body), ['error'])
  assert.equal(body.error.code, code)
  assert.equal(typeof body.error.message, 'string')
  assert.ok(!JSON.stringify(body).includes(' at '), 'no stack trace in the answer')
}

test('APP unknown route answers 404 in the error shape without X-Powered-By', async () => {
  const response = await client(app).get('/api/no-such-endpoint')
  assert.equal(response.status, 404)
  isErrorShape(response.body, 'NOT_FOUND')
  assert.equal(response.headers['x-powered-by'], undefined)
  assert.equal(response.headers['x-content-type-options'], 'nosniff')
})

test('APP broken JSON answers 400 and a body over 100 KB answers 413', async () => {
  const api = client(app)
  const broken = await api.send('POST', '/api/auth/login', { raw: '{"email":', headers: { 'Content-Type': 'application/json' } })
  assert.equal(broken.status, 400)
  isErrorShape(broken.body, 'VALIDATION_ERROR')

  const huge = await api.send('POST', '/api/auth/login', {
    raw: JSON.stringify({ email: 'a@b.c', password: 'x'.repeat(120 * 1024) }),
    headers: { 'Content-Type': 'application/json' },
  })
  assert.equal(huge.status, 413)
  isErrorShape(huge.body, 'PAYLOAD_TOO_LARGE')
})

test('APP every protected prefix answers 401 without a token', async () => {
  const api = client(app)
  for (const [method, urlPath] of [
    ['GET', '/api/bookings'],
    ['GET', '/api/bookings/GS-1001'],
    ['GET', '/api/conversations'],
    ['POST', '/api/clash-check'],
    ['GET', '/api/staff/jobs'],
    ['GET', '/api/admin/settings'],
    ['GET', '/api/admin/accounts'],
  ]) {
    const response = await api.send(method, urlPath)
    assert.equal(response.status, 401, `${method} ${urlPath}`)
    isErrorShape(response.body, 'UNAUTHORIZED')
  }
})
