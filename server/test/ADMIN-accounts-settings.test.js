// ADMIN — Superadmin lists and creates Admin accounts, reads and changes opening hours
// (docs/api/06-admin.md, TN §2.10). The role matrix for these endpoints is in AUTH-roles.test.js.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'

let app
let superadmin
before(async () => {
  app = await startApp()
  await resetDb()
  superadmin = client(app, await login(app, 'superadmin'))
})
after(async () => { await app?.close() })

const countUsers = async () => Number((await sql(app, 'SELECT count(*)::int AS n FROM users'))[0].n)

test('ADMIN superadmin lists only Admin accounts, without any password data', async () => {
  const response = await superadmin.get('/api/admin/accounts')
  assert.equal(response.status, 200)
  assert.deepEqual(response.body, {
    items: [{ id: 'u-thao', name: 'Thảo', email: 'thao@gradstudio.test', role: 'admin', active: true }],
  })
})

test('ADMIN superadmin creates an Admin who can sign in at once; ids are u-admin-2, u-admin-3', async () => {
  const created = await superadmin.post('/api/admin/accounts', { name: '  Admin mới  ', email: 'Admin2@GradStudio.test', password: 'admin2-demo' })
  assert.equal(created.status, 201)
  assert.deepEqual(created.body, { id: 'u-admin-2', name: 'Admin mới', email: 'admin2@gradstudio.test', role: 'admin', active: true })

  const [row] = await sql(app, 'SELECT role, password_hash FROM users WHERE id = $1', ['u-admin-2'])
  assert.equal(row.role, 'admin')
  assert.match(row.password_hash, /^\$2[aby]\$\d{2}\$/, 'only a bcrypt hash is stored')
  assert.ok(!row.password_hash.includes('admin2-demo'))

  const signIn = await client(app).post('/api/auth/login', { email: 'admin2@gradstudio.test', password: 'admin2-demo' })
  assert.equal(signIn.status, 200)
  assert.deepEqual(signIn.body.user, { id: 'u-admin-2', name: 'Admin mới', role: 'admin' })

  const next = await superadmin.post('/api/admin/accounts', { name: 'Admin ba', email: 'admin3@gradstudio.test', password: 'admin3-demo' })
  assert.equal(next.status, 201)
  assert.equal(next.body.id, 'u-admin-3')

  const list = await superadmin.get('/api/admin/accounts')
  assert.equal(list.status, 200)
  assert.deepEqual(list.body.items.map((item) => item.id), ['u-thao', 'u-admin-2', 'u-admin-3'])
})

test('ADMIN creating an Admin refuses a role field and bad fields, and stores nothing', async () => {
  const usersBefore = await countUsers()
  const withRole = await superadmin.post('/api/admin/accounts', { name: 'Admin bốn', email: 'admin4@gradstudio.test', password: 'admin4-demo', role: 'superadmin' })
  assert.equal(withRole.status, 400)
  assert.equal(withRole.body.error.code, 'VALIDATION_ERROR')
  assert.equal(withRole.body.error.fields.role, 'Trường này không được hỗ trợ.')

  const bad = await superadmin.post('/api/admin/accounts', { name: 'A', email: 'not-an-email', password: 'short' })
  assert.equal(bad.status, 400)
  assert.deepEqual(bad.body, {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Dữ liệu tài khoản không hợp lệ.',
      fields: { name: 'Nhập họ tên từ 2 đến 100 ký tự.', email: 'Nhập e-mail hợp lệ.', password: 'Mật khẩu từ 8 đến 72 ký tự.' },
    },
  })

  const injected = await superadmin.post('/api/admin/accounts', { name: { $ne: null }, email: 'admin5@gradstudio.test', password: 'admin5-demo' })
  assert.equal(injected.status, 400)
  assert.ok(injected.body.error.fields.name)
  assert.equal(await countUsers(), usersBefore)

  const ok = await superadmin.post('/api/admin/accounts', { name: 'Admin sáu', email: 'admin6@gradstudio.test', password: 'admin6-demo' })
  assert.equal(ok.status, 201)
  assert.equal(await countUsers(), usersBefore + 1)
})

test('ADMIN an e-mail or a name already in use gives 409 and creates nothing', async () => {
  const usersBefore = await countUsers()
  const sameEmail = await superadmin.post('/api/admin/accounts', { name: 'Admin khác', email: 'THAO@gradstudio.test', password: 'another-demo' })
  assert.equal(sameEmail.status, 409)
  assert.deepEqual(sameEmail.body, {
    error: {
      code: 'CONFLICT',
      message: 'E-mail đã được dùng cho một tài khoản khác.',
      fields: { email: 'E-mail đã được dùng cho một tài khoản khác.' },
    },
  })

  const sameName = await superadmin.post('/api/admin/accounts', { name: 'Mai', email: 'mai2@gradstudio.test', password: 'another-demo' })
  assert.equal(sameName.status, 409)
  assert.equal(sameName.body.error.code, 'CONFLICT')
  assert.ok(sameName.body.error.fields.name)
  assert.equal(await countUsers(), usersBefore)

  const ok = await superadmin.post('/api/admin/accounts', { name: 'Admin bảy', email: 'admin7@gradstudio.test', password: 'admin7-demo' })
  assert.equal(ok.status, 201)
})

test('ADMIN settings show weekday and weekend hours; PUT without weekend fields keeps them', async () => {
  const read = await superadmin.get('/api/admin/settings')
  assert.equal(read.status, 200)
  assert.deepEqual(read.body, { openingTime: '08:00', closingTime: '20:00', weekendOpeningTime: '07:30', weekendClosingTime: '20:00', reminderHoursBefore: 24 })

  const weekdayOnly = await superadmin.put('/api/admin/settings', { openingTime: '08:30', closingTime: '19:00', reminderHoursBefore: 12 })
  assert.equal(weekdayOnly.status, 200)
  assert.deepEqual(weekdayOnly.body, { openingTime: '08:30', closingTime: '19:00', weekendOpeningTime: '07:30', weekendClosingTime: '20:00', reminderHoursBefore: 12 })

  const all = await superadmin.put('/api/admin/settings', { openingTime: '08:00', closingTime: '20:00', weekendOpeningTime: '07:00', weekendClosingTime: '21:00', reminderHoursBefore: 24 })
  assert.equal(all.status, 200)
  const again = await superadmin.get('/api/admin/settings')
  assert.deepEqual(again.body, { openingTime: '08:00', closingTime: '20:00', weekendOpeningTime: '07:00', weekendClosingTime: '21:00', reminderHoursBefore: 24 })
  const [row] = await sql(app, 'SELECT opening_min, weekend_opening_min, weekend_closing_min FROM settings WHERE id = 1')
  assert.deepEqual(row, { opening_min: 480, weekend_opening_min: 420, weekend_closing_min: 1260 })
})

test('ADMIN bad settings give 400 with one message per field and change nothing', async () => {
  const good = { openingTime: '08:00', closingTime: '20:00', weekendOpeningTime: '07:30', weekendClosingTime: '20:00', reminderHoursBefore: 24 }
  assert.equal((await superadmin.put('/api/admin/settings', good)).status, 200)

  const bad = await superadmin.put('/api/admin/settings', { openingTime: '20:00', closingTime: '08:00', weekendOpeningTime: '7h30', reminderHoursBefore: 0 })
  assert.equal(bad.status, 400)
  assert.deepEqual(bad.body, {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Cài đặt không hợp lệ.',
      fields: {
        closingTime: 'Giờ đóng cửa phải sau giờ mở cửa.',
        weekendOpeningTime: 'Nhập giờ theo HH:MM.',
        reminderHoursBefore: 'Nhập số giờ nguyên từ 1 đến 168.',
      },
    },
  })

  const cases = [
    [{ ...good, openingTime: '24:00' }, 'openingTime'],
    [{ ...good, closingTime: '8:00' }, 'closingTime'],
    [{ ...good, weekendOpeningTime: '21:00' }, 'weekendClosingTime'],
    [{ ...good, reminderHoursBefore: 1.5 }, 'reminderHoursBefore'],
    [{ ...good, reminderHoursBefore: '24' }, 'reminderHoursBefore'],
    [{ ...good, reminderHoursBefore: 169 }, 'reminderHoursBefore'],
    [{ ...good, timezone: '+07:00' }, 'timezone'],
    [{ closingTime: '20:00', reminderHoursBefore: 24 }, 'openingTime'],
  ]
  for (const [body, field] of cases) {
    const response = await superadmin.put('/api/admin/settings', body)
    assert.equal(response.status, 400, JSON.stringify(body))
    assert.ok(response.body.error.fields[field], `${field} is named for ${JSON.stringify(body)}`)
  }

  const unchanged = await superadmin.get('/api/admin/settings')
  assert.deepEqual(unchanged.body, good)
})
