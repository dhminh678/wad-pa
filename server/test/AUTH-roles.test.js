// AUTH — roles (rubric criterion 5, TN §3): the role comes only from the signed token and is
// checked on every Superadmin endpoint; a token whose account changed role or was locked
// stops working. Ownership checks (S4) are in S4-*.test.js.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'

let app
const tokens = {}
before(async () => {
  app = await startApp()
  await resetDb()
  for (const name of ['linh', 'customer2', 'thao', 'mai', 'tuan', 'staff3', 'superadmin']) tokens[name] = await login(app, name)
})
after(async () => { await app?.close() })

const FORBIDDEN = { error: { code: 'FORBIDDEN', message: 'Không có quyền truy cập.' } }
const SETTINGS = { openingTime: '08:00', closingTime: '20:00', reminderHoursBefore: 24 }
let accountNumber = 0
const newAccount = () => {
  accountNumber++
  return { name: `Admin thử ${accountNumber}`, email: `role-check-${accountNumber}@gradstudio.test`, password: 'role-check-demo' }
}
const SUPERADMIN_ENDPOINTS = [
  ['GET', '/api/admin/accounts', () => undefined, 200],
  ['POST', '/api/admin/accounts', newAccount, 201],
  ['GET', '/api/admin/settings', () => undefined, 200],
  ['PUT', '/api/admin/settings', () => SETTINGS, 200],
]

const call = (name, method, path, json) => client(app, tokens[name]).send(method, path, json === undefined ? {} : { json })

test('AUTH every Superadmin endpoint answers 403 to customers, Admins and staff, and works for superadmin', async () => {
  for (const [method, path, body, okStatus] of SUPERADMIN_ENDPOINTS) {
    for (const name of ['linh', 'customer2', 'thao', 'mai', 'tuan', 'staff3']) {
      const response = await call(name, method, path, body())
      assert.equal(response.status, 403, `${name} ${method} ${path}`)
      assert.deepEqual(response.body, FORBIDDEN, `${name} ${method} ${path}`)
    }
    const allowed = await call('superadmin', method, path, body())
    assert.equal(allowed.status, okStatus, `superadmin ${method} ${path}`)
  }
  const admins = await sql(app, "SELECT count(*)::int AS n FROM users WHERE email LIKE 'role-check-%'")
  assert.equal(admins[0].n, 1, 'only the superadmin request created an account')
})

test('AUTH the role is never taken from the query, a header or the body', async () => {
  const query = await call('linh', 'GET', '/api/admin/settings?role=superadmin')
  assert.equal(query.status, 403)
  const header = await client(app, tokens.thao).get('/api/admin/accounts', { headers: { 'X-Role': 'superadmin', 'X-User-Role': 'superadmin' } })
  assert.equal(header.status, 403)
  const body = await call('mai', 'PUT', '/api/admin/settings', { ...SETTINGS, role: 'superadmin' })
  assert.equal(body.status, 403)

  const allowed = await call('superadmin', 'GET', '/api/admin/settings')
  assert.equal(allowed.status, 200)
})

test('AUTH a 403 comes before validation: a forbidden caller learns nothing about the body', async () => {
  const forbidden = await call('thao', 'PUT', '/api/admin/settings', { openingTime: 'bad' })
  assert.equal(forbidden.status, 403)
  assert.deepEqual(forbidden.body, FORBIDDEN)
  const checked = await call('superadmin', 'PUT', '/api/admin/settings', { openingTime: 'bad' })
  assert.equal(checked.status, 400)
})

test('AUTH a token stops working when its account changes role or is locked', async () => {
  const thaoToken = await login(app, 'thao')
  const before = await client(app, thaoToken).get('/api/conversations')
  assert.notEqual(before.status, 401)

  await sql(app, "UPDATE users SET role = 'superadmin' WHERE id = 'u-thao'")
  const promoted = await client(app, thaoToken).get('/api/admin/settings')
  assert.equal(promoted.status, 401, 'the old token still says admin: it must not be trusted')
  await sql(app, "UPDATE users SET role = 'admin' WHERE id = 'u-thao'")

  const mai = await login(app, 'mai')
  await sql(app, "UPDATE users SET active = false WHERE id = 'u-mai'")
  const locked = await client(app, mai).get('/api/staff/jobs')
  assert.equal(locked.status, 401)
  await sql(app, "UPDATE users SET active = true WHERE id = 'u-mai'")
  const unlocked = await client(app, mai).get('/api/staff/jobs')
  assert.notEqual(unlocked.status, 401)
})
