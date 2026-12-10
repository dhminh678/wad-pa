// R4: successful deposit holds slot, rechecks resources, creates jobs and reminder (TN §2.6–§2.8).
// Owner: Phúc.
import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'
import { buildSignedReturnParams } from './helpers/vnpay.js'

let app
before(async () => {
  app = await startApp()
})
beforeEach(async () => {
  await resetDb()
})
after(async () => {
  await app?.close()
})

async function arrangeLinhGs1024() {
  await sql(app, "UPDATE proposals SET status = 'agreed' WHERE id = 'proposal-linh'")
  await sql(app, "UPDATE conversations SET status = 'Đã chốt lịch' WHERE id = 'conv-linh'")
  await sql(
    app,
    `INSERT INTO bookings (
       id, conversation_id, proposal_id, customer_id, package_id, headcount,
       day, makeup_start, makeup_end, shoot_start, shoot_end, room,
       makeup_artist_id, photographer_id, editor_id, extras,
       status, payment_status, total, deposit, remaining_due
     ) VALUES (
       'GS-1024', 'conv-linh', 'proposal-linh', 'u-linh', 'pkg-premium', NULL,
       '2026-10-24', 780, 840, 840, 960, 'Phòng B',
       'u-mai', 'u-tuan', 'u-tuan', ARRAY['Makeup'],
       'Chờ cọc 30%', 'Chờ cọc', 1800000, 540000, 1260000
     )`,
  )
}

test('R4 successful deposit on makeup booking (GS-1024) holds slot, creates 3 jobs and 13:00 reminder', async () => {
  await arrangeLinhGs1024()
  const api = client(app, await login(app, 'linh'))

  const started = await api.post('/api/bookings/GS-1024/deposit/payment', {})
  assert.equal(started.status, 200)
  assert.equal(started.body.amount, 540000)
  assert.equal(new URL(started.body.gatewayUrl).searchParams.get('vnp_Amount'), '54000000')

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1024',
    amount: 540000,
  })
  const confirmed = await api.post('/api/bookings/GS-1024/payments/confirm', { params })
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.body.bookingStatus, 'Đã đặt lịch')
  assert.equal(confirmed.body.paymentStatus, 'Đã cọc 30%')
  assert.equal(confirmed.body.remaining, 1260000)

  const jobs = await sql(app, 'SELECT id, staff_id, work, status FROM jobs WHERE booking_id = $1 ORDER BY id', ['GS-1024'])
  assert.deepEqual(
    jobs.map((j) => ({ id: j.id, staff_id: j.staff_id, work: j.work, status: j.status })),
    [
      { id: 'job-1024-edit', staff_id: 'u-tuan', work: 'Chỉnh ảnh', status: 'Chưa bắt đầu' },
      { id: 'job-1024-makeup', staff_id: 'u-mai', work: 'Make-up', status: 'Chưa bắt đầu' },
      { id: 'job-1024-photo', staff_id: 'u-tuan', work: 'Chụp ảnh', status: 'Chưa bắt đầu' },
    ],
  )

  const reminders = await sql(
    app,
    'SELECT scheduled_at, recipient, email_status, body FROM reminders WHERE booking_id = $1',
    ['GS-1024'],
  )
  assert.equal(reminders.length, 1)
  assert.equal(new Date(reminders[0].scheduled_at).getTime(), new Date('2026-10-23T13:00:00+07:00').getTime())
  assert.equal(reminders[0].recipient, 'linh@gradstudio.test')
  assert.equal(reminders[0].email_status, 'Chờ gửi')
  assert.match(reminders[0].body, /GS-1024/)
  assert.match(reminders[0].body, /13:00/)
  assert.match(reminders[0].body, /Phòng B/)
})

test('R4 successful deposit on non-makeup booking creates photo and edit jobs only', async () => {
  const api = client(app, await login(app, 'customer2'))

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1003',
    amount: 207000,
  })
  const confirmed = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.body.bookingStatus, 'Đã đặt lịch')

  const jobs = await sql(app, 'SELECT id, work FROM jobs WHERE booking_id = $1 ORDER BY id', ['GS-1003'])
  assert.deepEqual(
    jobs.map((j) => ({ id: j.id, work: j.work })),
    [
      { id: 'job-1003-edit', work: 'Chỉnh ảnh' },
      { id: 'job-1003-photo', work: 'Chụp ảnh' },
    ],
  )

  const reminders = await sql(app, 'SELECT scheduled_at, body FROM reminders WHERE booking_id = $1', ['GS-1003'])
  assert.equal(reminders.length, 1)
  assert.equal(new Date(reminders[0].scheduled_at).getTime(), new Date('2026-10-25T09:00:00+07:00').getTime())
  assert.match(reminders[0].body, /09:00/)
  assert.match(reminders[0].body, /Phòng C/)
})

test('R4 deposit confirmed after slot was taken keeps booking awaiting deposit and records deposit received', async () => {
  const api = client(app, await login(app, 'customer2'))

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)

  // Another customer/admin already confirmed an overlapping booking for u-tuan + Phòng C on 2026-10-26 09:00-10:00.
  await sql(
    app,
    "INSERT INTO conversations (id, customer_id, status, day) VALUES ('conv-clash-test', 'u-linh', 'Đã chốt lịch', '2026-10-26')",
  )
  await sql(
    app,
    `INSERT INTO proposals (id, conversation_id, status, day, shoot_start, shoot_end, room, photographer)
     VALUES ('proposal-clash-test', 'conv-clash-test', 'agreed', '2026-10-26', 540, 600, 'Phòng C', 'Tuấn')`,
  )
  await sql(
    app,
    `INSERT INTO bookings (
       id, conversation_id, proposal_id, customer_id, package_id, headcount,
       day, shoot_start, shoot_end, room, photographer_id, editor_id,
       status, payment_status, total, deposit, remaining_due
     ) VALUES (
       'GS-1099', 'conv-clash-test', 'proposal-clash-test', 'u-linh', 'pkg-portrait-basic', NULL,
       '2026-10-26', 540, 600, 'Phòng C', 'u-tuan', 'u-tuan',
       'Đã đặt lịch', 'Đã cọc 30%', 690000, 207000, 483000
     )`,
  )

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1003',
    amount: 207000,
  })
  const confirmed = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(confirmed.status, 409)
  assert.equal(confirmed.body.error.code, 'CONFLICT')

  const [payment] = await sql(app, 'SELECT status FROM payments WHERE id = $1', [started.body.paymentId])
  assert.equal(payment.status, 'Đã thanh toán')

  const [booking] = await sql(app, 'SELECT status, payment_status FROM bookings WHERE id = $1', ['GS-1003'])
  assert.equal(booking.status, 'Chờ cọc 30%')
  assert.equal(booking.payment_status, 'Đã nhận cọc, chờ đổi giờ')

  const jobs = await sql(app, 'SELECT id FROM jobs WHERE booking_id = $1', ['GS-1003'])
  assert.equal(jobs.length, 0)
  const reminders = await sql(app, 'SELECT id FROM reminders WHERE booking_id = $1', ['GS-1003'])
  assert.equal(reminders.length, 0)
})

test('R4 failed deposit creates no jobs and no reminders', async () => {
  const api = client(app, await login(app, 'customer2'))

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1003',
    amount: 207000,
    responseCode: '24',
  })
  const failed = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(failed.status, 200)
  assert.equal(failed.body.result, 'failure')

  const jobs = await sql(app, 'SELECT id FROM jobs WHERE booking_id = $1', ['GS-1003'])
  assert.equal(jobs.length, 0)
  const reminders = await sql(app, 'SELECT id FROM reminders WHERE booking_id = $1', ['GS-1003'])
  assert.equal(reminders.length, 0)
})
