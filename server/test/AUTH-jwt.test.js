// AUTH — sign-in with JWT (rubric criterion 5, docs/api/01-auth.md):
// HS256 token with exp ≤ 24 h, one answer for wrong password and unknown e-mail,
// string-only fields, 401 for every bad token on every protected prefix, logout revokes.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { client, login, resetDb, startApp } from './helpers.js'

let app
before(async () => {
  app = await startApp()
  await resetDb()
})
after(async () => { await app?.close() })

const b64url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
const decodePart = (part) => JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))

const PROTECTED = [
  ['GET', '/api/bookings'],
  ['GET', '/api/conversations'],
  ['POST', '/api/clash-check'],
  ['GET', '/api/staff/jobs'],
  ['GET', '/api/admin/settings'],
  ['POST', '/api/auth/logout'],
]

test('AUTH login answers a HS256 JWT with sub, role, jti and exp at most 24 hours ahead', async () => {
  const response = await client(app).post('/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo' })
  assert.equal(response.status, 200)
  assert.deepEqual(Object.keys(response.body).sort(), ['token', 'user'])
  assert.deepEqual(response.body.user, { id: 'u-linh', name: 'Nguyễn Thùy Linh', role: 'customer' })

  const [header, payload] = response.body.token.split('.').slice(0, 2).map(decodePart)
  assert.equal(header.alg, 'HS256')
  assert.equal(payload.sub, 'u-linh')
  assert.equal(payload.role, 'customer')
  assert.equal(typeof payload.jti, 'string')
  assert.ok(payload.jti.length >= 16)
  assert.ok(Number.isInteger(payload.exp) && Number.isInteger(payload.iat))
  assert.ok(payload.exp > payload.iat && payload.exp - payload.iat <= 24 * 3600, 'exp is at most 24 hours ahead')
  assert.doesNotThrow(() => jwt.verify(response.body.token, process.env.JWT_SECRET, { algorithms: ['HS256'] }))

  const staff = await client(app).post('/api/auth/login', { email: 'staff3@gradstudio.test', password: 'staff3-demo' })
  assert.equal(staff.status, 200)
  assert.equal(staff.body.user.role, 'staff')
})

test('AUTH a wrong password and an unknown e-mail get the same 401 answer', async () => {
  const api = client(app)
  const wrongPassword = await api.post('/api/auth/login', { email: 'linh@gradstudio.test', password: 'wrong-password' })
  const unknownEmail = await api.post('/api/auth/login', { email: 'nobody@gradstudio.test', password: 'wrong-password' })
  assert.equal(wrongPassword.status, 401)
  assert.equal(unknownEmail.status, 401)
  assert.deepEqual(unknownEmail.body, wrongPassword.body)
  assert.equal(wrongPassword.body.error.code, 'UNAUTHORIZED')

  const injected = await api.post('/api/auth/login', { email: 'linh@gradstudio.test', password: "' OR '1'='1" })
  assert.equal(injected.status, 401)
  assert.deepEqual(injected.body, wrongPassword.body)
})

test('AUTH login fields must be strings and unknown fields such as role are refused', async () => {
  const api = client(app)
  const operator = await api.post('/api/auth/login', { email: { $ne: null }, password: { $ne: null } })
  assert.equal(operator.status, 400)
  assert.equal(operator.body.error.code, 'VALIDATION_ERROR')
  assert.ok(operator.body.error.fields.email)
  assert.ok(operator.body.error.fields.password)

  const notEmail = await api.post('/api/auth/login', { email: "' OR '1'='1", password: "'; DROP TABLE users; --" })
  assert.equal(notEmail.status, 400)
  assert.ok(notEmail.body.error.fields.email)

  const withRole = await api.post('/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo', role: 'admin' })
  assert.equal(withRole.status, 400)
  assert.ok(withRole.body.error.fields.role)

  const missing = await api.post('/api/auth/login', { email: 'linh@gradstudio.test' })
  assert.equal(missing.status, 400)
  assert.ok(missing.body.error.fields.password)

  // The users table is intact after the injection attempts, and Linh can still sign in.
  assert.equal((await api.post('/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo' })).status, 200)
})

test('AUTH every protected prefix answers 401 to a missing, foreign, alg:none, expired or edited token', async () => {
  const good = await login(app, 'linh')
  const [header, payload, signature] = good.split('.')
  const claims = decodePart(payload)
  const now = Math.floor(Date.now() / 1000)

  const badTokens = {
    none: null,
    garbage: 'invalid-audit-token',
    otherSecret: jwt.sign({ sub: 'u-thao', role: 'admin', name: 'Thảo', jti: 'forged-jti-0000000' }, 'wrong-secret', { algorithm: 'HS256', expiresIn: '1h' }),
    algNone: `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({ ...claims, role: 'admin' })}.`,
    expired: jwt.sign({ sub: 'u-linh', role: 'customer', name: 'Nguyễn Thùy Linh', jti: 'expired-jti-00000', iat: now - 7200, exp: now - 60 }, process.env.JWT_SECRET, { algorithm: 'HS256' }),
    edited: `${header}.${b64url({ ...claims, role: 'admin', sub: 'u-thao' })}.${signature}`,
  }

  for (const [name, token] of Object.entries(badTokens)) {
    const api = client(app, token)
    for (const [method, urlPath] of PROTECTED) {
      const response = await api.send(method, urlPath, token ? {} : { headers: {} })
      assert.equal(response.status, 401, `${name} token on ${method} ${urlPath}`)
      assert.equal(response.body.error.code, 'UNAUTHORIZED')
    }
  }

  // The genuine token is accepted on the same path (logout answers 200).
  const accepted = await client(app, good).post('/api/auth/logout')
  assert.equal(accepted.status, 200)
})

test('AUTH logout revokes that token on every protected endpoint, a new sign-in works', async () => {
  const token = await login(app, 'thao')
  const api = client(app, token)
  const logout = await api.post('/api/auth/logout')
  assert.equal(logout.status, 200)
  assert.deepEqual(logout.body, { ok: true })

  for (const [method, urlPath] of PROTECTED) {
    const reused = await api.send(method, urlPath)
    assert.equal(reused.status, 401, `revoked token on ${method} ${urlPath}`)
  }

  const fresh = await login(app, 'thao')
  assert.notEqual(fresh, token)
  assert.equal((await client(app, fresh).post('/api/auth/logout')).status, 200)
})
