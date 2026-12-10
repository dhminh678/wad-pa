// SEED — `npm run seed` gives the same state on an empty and on a seeded database
// (rubric criterion 4), with the 7 demo accounts and the brief's example story (TN §7).
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'
import { resetDb, sql, startApp } from './helpers.js'
import { DEMO_ACCOUNTS } from '../src/db/seedData.js'

let app
before(async () => { app = await startApp() })
after(async () => { await app?.close() })

const TABLES = [
  'settings', 'rooms', 'staff_unavailability', 'services', 'packages', 'extras', 'reviews', 'sample_photos',
  'conversations', 'messages', 'proposals', 'bookings', 'photos', 'booking_selection', 'payments', 'jobs', 'reminders',
]
const SEQUENCES = ['booking_seq', 'conv_seq', 'msg_seq', 'photo_seq', 'admin_seq']

async function snapshot() {
  const state = {}
  state.users = await sql(app, 'SELECT id, email, name, role, skills, active, created_at FROM users ORDER BY id')
  for (const table of TABLES) {
    // Table names come from the constant list above, never from a request.
    state[table] = await sql(app, `SELECT * FROM ${table} AS t ORDER BY t::text`)
  }
  for (const sequence of SEQUENCES) {
    state[sequence] = await sql(app, `SELECT last_value, is_called FROM ${sequence}`)
  }
  return JSON.parse(JSON.stringify(state))
}

test('SEED gives the same state on an empty and on a seeded database', async () => {
  await sql(app, 'DROP SCHEMA IF EXISTS public CASCADE')
  await sql(app, 'CREATE SCHEMA public')
  await resetDb()
  const first = await snapshot()
  await resetDb()
  const second = await snapshot()

  assert.equal(first.users.length, 7, 'seven demo accounts')
  assert.equal(first.packages.length, 6, 'six packages')
  assert.ok(first.bookings.length >= 3, 'GS-1001, GS-1002, GS-1003')
  assert.deepEqual(second, first)
})

test('SEED creates the 7 demo accounts with hashed passwords only', async () => {
  await resetDb()
  assert.deepEqual(Object.keys(DEMO_ACCOUNTS).sort(), ['customer2', 'linh', 'mai', 'staff3', 'superadmin', 'thao', 'tuan'])
  const users = await sql(app, 'SELECT id, email, role, password_hash FROM users')
  const expectedRoles = { linh: 'customer', customer2: 'customer', thao: 'admin', mai: 'staff', tuan: 'staff', staff3: 'staff', superadmin: 'superadmin' }
  for (const [name, account] of Object.entries(DEMO_ACCOUNTS)) {
    const user = users.find((row) => row.email === account.email)
    assert.ok(user, `${name} exists`)
    assert.equal(user.role, expectedRoles[name], `${name} role`)
    assert.match(user.password_hash, /^\$2[aby]\$\d{2}\$/, `${name} password is a bcrypt hash`)
    assert.ok(!user.password_hash.includes(account.password), `${name} password is not stored as text`)
    assert.equal(await bcrypt.compare(account.password, user.password_hash), true, `${name} demo password matches`)
  }
  const columns = await sql(app, "SELECT column_name FROM information_schema.columns WHERE table_name = 'users'")
  assert.ok(!columns.some((column) => /^password$/i.test(column.column_name)), 'no plain password column')
})

test('SEED tells the brief story: conv-linh pending, Mai busy, GS-1024 not created yet', async () => {
  await resetDb()
  const [conversation] = await sql(app, "SELECT customer_id, status FROM conversations WHERE id = 'conv-linh'")
  assert.deepEqual(conversation, { customer_id: 'u-linh', status: 'Đang tư vấn' })

  const [message] = await sql(app, "SELECT id, sender, body FROM messages WHERE conversation_id = 'conv-linh' ORDER BY created_at LIMIT 1")
  assert.deepEqual(message, { id: 'msg-1', sender: 'customer', body: 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?' })

  const [proposal] = await sql(app, "SELECT status, day, makeup_start, makeup_end, shoot_start, shoot_end, room, makeup_artist, photographer FROM proposals WHERE id = 'proposal-linh'")
  assert.deepEqual(proposal, {
    status: 'pending', day: '2026-10-24', makeup_start: 780, makeup_end: 840, shoot_start: 840, shoot_end: 960,
    room: 'Phòng B', makeup_artist: 'Mai', photographer: 'Tuấn',
  })

  assert.deepEqual(await sql(app, "SELECT id FROM bookings WHERE conversation_id = 'conv-linh' OR day = '2026-10-24'"), [])
  assert.deepEqual(await sql(app, 'SELECT last_value, is_called FROM booking_seq'), [{ last_value: '1024', is_called: false }])

  const [busy] = await sql(app, `SELECT u.name, s.day, s.start_min, s.end_min
                                   FROM staff_unavailability s JOIN users u ON u.id = s.staff_id`)
  assert.deepEqual(busy, { name: 'Mai', day: '2026-10-24', start_min: 480, end_min: 720 })

  const [settings] = await sql(app, 'SELECT opening_min, closing_min, weekend_opening_min, weekend_closing_min, reminder_hours_before FROM settings')
  assert.deepEqual(settings, { opening_min: 480, closing_min: 1200, weekend_opening_min: 450, weekend_closing_min: 1200, reminder_hours_before: 24 })

  const [premium] = await sql(app, "SELECT price, pricing, shoot_minutes, edited_photos, includes_makeup FROM packages WHERE id = 'pkg-premium'")
  assert.deepEqual(premium, { price: 1800000, pricing: 'fixed', shoot_minutes: 120, edited_photos: 30, includes_makeup: true })
  assert.deepEqual((await sql(app, 'SELECT price FROM extras ORDER BY id')).map((row) => row.price), [0, 0])
})

test('SEED customer2 bookings GS-1001, GS-1002, GS-1003 carry the late-flow states', async () => {
  await resetDb()
  const bookings = await sql(app, `SELECT id, customer_id, status, payment_status, total, deposit, remaining_due, final_file_link, day
                                     FROM bookings ORDER BY id`)
  const byId = Object.fromEntries(bookings.map((row) => [row.id, row]))
  for (const id of ['GS-1001', 'GS-1002', 'GS-1003']) assert.equal(byId[id]?.customer_id, 'u-customer2', `${id} belongs to customer2`)

  assert.equal(byId['GS-1001'].status, 'Đã đặt lịch')
  assert.equal(byId['GS-1001'].payment_status, 'Đã cọc 30%')
  assert.deepEqual([byId['GS-1001'].total, byId['GS-1001'].deposit, byId['GS-1001'].remaining_due], [1800000, 540000, 1260000])
  const jobs1001 = await sql(app, "SELECT id, work, status FROM jobs WHERE booking_id = 'GS-1001' ORDER BY id")
  assert.deepEqual(jobs1001, [
    { id: 'job-1001-edit', work: 'Chỉnh ảnh', status: 'Chưa bắt đầu' },
    { id: 'job-1001-makeup', work: 'Make-up', status: 'Hoàn thành' },
    { id: 'job-1001-photo', work: 'Chụp ảnh', status: 'Hoàn thành' },
  ])
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM photos WHERE booking_id = 'GS-1001'"))[0].n, 3)
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM booking_selection WHERE booking_id = 'GS-1001'"))[0].n, 0)
  const [reminder] = await sql(app, "SELECT email_status, scheduled_at <= $1::timestamptz AS due FROM reminders WHERE booking_id = 'GS-1001'", ['2026-10-23T14:00:00+07:00'])
  assert.deepEqual(reminder, { email_status: 'Chờ gửi', due: true })

  assert.equal(byId['GS-1002'].status, 'Đã đặt lịch')
  assert.equal(byId['GS-1002'].payment_status, 'Đã thanh toán đủ')
  assert.equal(byId['GS-1002'].remaining_due, 0)
  assert.equal(byId['GS-1002'].final_file_link, '')
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM booking_selection WHERE booking_id = 'GS-1002'"))[0].n, 2)
  assert.deepEqual(await sql(app, "SELECT status FROM jobs WHERE booking_id = 'GS-1002' AND work = 'Chỉnh ảnh'"), [{ status: 'Hoàn thành' }])
  assert.deepEqual(await sql(app, "SELECT email_status FROM reminders WHERE booking_id = 'GS-1002'"), [{ email_status: 'Đã gửi' }])

  assert.equal(byId['GS-1003'].status, 'Chờ cọc 30%')
  assert.equal(byId['GS-1003'].payment_status, 'Chờ cọc')
  assert.deepEqual(await sql(app, "SELECT id FROM jobs WHERE booking_id = 'GS-1003'"), [])
  assert.deepEqual(await sql(app, "SELECT id FROM payments WHERE booking_id = 'GS-1003'"), [])

  for (const row of bookings) assert.notEqual(row.day, '2026-10-24', `${row.id} must not touch 24/10 (R1)`)
})
