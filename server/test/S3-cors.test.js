// S3 — CORS with CORS_ORIGIN set: only that exact origin is echoed, never "*", never an
// unknown origin; a preflight from another origin gets no CORS header (TN §3).
// The default (CORS_ORIGIN empty → no CORS header at all) is in S3-cors-default.test.js.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, startApp } from './helpers.js'

const ALLOWED = 'http://localhost:4173'
let app
before(async () => {
  app = await startApp({ env: { CORS_ORIGIN: ALLOWED } })
  await resetDb()
})
after(async () => { await app?.close() })

const corsHeaders = (headers) => Object.keys(headers).filter((name) => name.startsWith('access-control-'))

test('S3 a request from http://attacker.example gets no CORS header, even with a valid token', async () => {
  const token = await login(app, 'linh')
  for (const path of ['/api/catalogue', '/api/bookings', '/api/conversations']) {
    const response = await client(app, token).get(path, { headers: { Origin: 'http://attacker.example' } })
    assert.notEqual(response.status, 401, path)
    assert.deepEqual(corsHeaders(response.headers), [], `${path} must not send CORS headers to attacker.example`)
  }
  const look_alikes = ['http://localhost:4173.attacker.example', 'http://localhost:41730', 'https://localhost:4173', 'null', 'http://LOCALHOST:4173 ']
  for (const origin of look_alikes) {
    const response = await client(app).get('/api/catalogue', { headers: { Origin: origin } })
    assert.equal(response.status, 200)
    assert.equal(response.headers['access-control-allow-origin'], undefined, origin)
  }
})

test('S3 the configured origin is echoed exactly, never "*", with Vary: Origin', async () => {
  const response = await client(app).get('/api/catalogue', { headers: { Origin: ALLOWED } })
  assert.equal(response.status, 200)
  assert.equal(response.headers['access-control-allow-origin'], ALLOWED)
  assert.match(response.headers.vary || '', /\bOrigin\b/i)
  assert.equal(response.headers['access-control-allow-credentials'], undefined, 'tokens travel in a header, not in cookies')

  const noOrigin = await client(app).get('/api/catalogue')
  assert.equal(noOrigin.status, 200)
  assert.equal(noOrigin.headers['access-control-allow-origin'], undefined)
})

test('S3 a preflight is answered only for the configured origin', async () => {
  const preflight = (origin) => client(app).send('OPTIONS', '/api/bookings', {
    headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization, content-type' },
  })
  const allowed = await preflight(ALLOWED)
  assert.equal(allowed.status, 204)
  assert.equal(allowed.headers['access-control-allow-origin'], ALLOWED)
  assert.match(allowed.headers['access-control-allow-methods'] || '', /POST/)
  assert.match((allowed.headers['access-control-allow-headers'] || '').toLowerCase(), /authorization/)
  assert.notEqual(allowed.headers['access-control-allow-origin'], '*')

  const attacker = await preflight('http://attacker.example')
  assert.deepEqual(corsHeaders(attacker.headers), [])
})
