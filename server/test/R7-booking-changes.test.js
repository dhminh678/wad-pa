import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'
let app, admin, customer
before(async () => { app = await startApp() })
beforeEach(async () => { await resetDb(); admin = client(app, await login(app, 'thao')); customer = client(app, await login(app, 'customer2')) })
after(async () => { await app?.close() })
async function booking(id = 'GS-1003') { const result = await admin.get(`/api/bookings/${id}`); assert.equal(result.status, 200); return result.body }
async function patch(id, body) { return admin.patch(`/api/bookings/${id}`, body) }

test('R7 reschedule rechecks clashes and moves jobs/reminders without changing money', async () => {
  await sql(app, "UPDATE jobs SET status='Chưa bắt đầu' WHERE booking_id='GS-1001' AND work='Chụp ảnh'")
  const before = await booking('GS-1001')
  const busy = await patch('GS-1001', { date: '2026-10-24', makeup: '09:00–10:00', shoot: '10:00–12:00', room: 'Phòng B' })
  assert.equal(busy.status, 409); assert.match(busy.body.error.message, /Mai.*08:00–12:00/)
  assert.equal((await booking('GS-1001')).date, before.date)
  const free = await patch('GS-1001', { date: '2026-10-24', makeup: '13:00–14:00', shoot: '14:00–16:00', room: 'Phòng B' })
  assert.equal(free.status, 200, JSON.stringify(free.body))
  assert.equal(free.body.date, '2026-10-24'); assert.equal(free.body.total, before.total); assert.equal(free.body.remaining, before.remaining)
  assert.equal(free.body.reminders.length, 1); assert.equal(free.body.reminders[0].scheduledAt, '2026-10-23T13:00:00+07:00')
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM jobs WHERE booking_id='GS-1001'"))[0].n, 3)
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM reminders WHERE booking_id='GS-1001' AND superseded=true"))[0].n, 1)
})

test('R7 cancellation releases people and room but preserves jobs, received money and conversation state', async () => {
  const slot = { date: '2026-10-23', time: '10:00–12:00', room: 'Phòng A', staff: ['Tuấn'] }
  assert.equal((await admin.post('/api/clash-check', slot)).body.hasClash, true)
  const before = await sql(app, "SELECT * FROM jobs WHERE booking_id='GS-1001' ORDER BY id")
  const result = await patch('GS-1001', { cancel: true })
  assert.equal(result.status, 200); assert.equal(result.body.status, 'Đã hủy'); assert.equal(result.body.cancelled, true)
  assert.equal(result.body.depositReceived, true); assert.deepEqual(result.body.reminders, [])
  assert.deepEqual(await sql(app, "SELECT * FROM jobs WHERE booking_id='GS-1001' ORDER BY id"), before)
  assert.equal((await sql(app, "SELECT status FROM conversations WHERE id='conv-1001'"))[0].status, 'Đã chốt lịch')
  assert.equal((await admin.post('/api/clash-check', slot)).body.hasClash, false)
  assert.equal((await patch('GS-1001', { cancel: true })).status, 409)
})

test('R7 an active pending payment blocks actual changes/cancel until expiry', async () => {
  const started = await customer.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  for (const change of [{ cancel: true }, { shoot: '10:00–11:00' }]) {
    const refused = await patch('GS-1003', change)
    assert.equal(refused.status, 409); assert.match(refused.body.error.message, /Khách đang thanh toán đến \d{2}:\d{2}/)
  }
  assert.equal((await booking()).shoot, '09:00–10:00')
  await sql(app, "UPDATE payments SET expires_at=now()-interval '1 minute' WHERE id=$1", [started.body.paymentId])
  const updated = await patch('GS-1003', { shoot: '10:00–11:00' })
  assert.equal(updated.status, 200); assert.equal(updated.body.shoot, '10:00–11:00')
  assert.equal((await sql(app, 'SELECT status FROM payments WHERE id=$1', [started.body.paymentId]))[0].status, 'Thất bại')
})

test('R7 no-op fields bypass job/pending/opening locks and do not create reminders', async () => {
  await sql(app, "INSERT INTO payments (id,booking_id,kind,amount,status,expires_at) VALUES ('pay-noop','GS-1001','remaining',1260000,'Chờ thanh toán',now()+interval '15 minutes')")
  await sql(app, 'UPDATE settings SET opening_min=720 WHERE id=1')
  const initial = await sql(app, "SELECT count(*)::int AS n FROM reminders WHERE booking_id='GS-1001'")
  const result = await patch('GS-1001', { date: '2026-10-23', makeup: '09:00–10:00', shoot: '10:00–12:00', room: 'Phòng A' })
  assert.equal(result.status, 200)
  assert.deepEqual(await sql(app, "SELECT count(*)::int AS n FROM reminders WHERE booking_id='GS-1001'"), initial)
  assert.equal((await patch('GS-1001', { shoot: '13:00–15:00' })).status, 409)
})

test('R7 received deposit awaiting reschedule becomes booked without another payment', async () => {
  await sql(app, "UPDATE bookings SET payment_status='Đã nhận cọc, chờ đổi giờ' WHERE id='GS-1003'")
  await sql(app, "INSERT INTO payments (id,booking_id,kind,amount,status,expires_at) VALUES ('pay-held','GS-1003','deposit',207000,'Đã thanh toán',now())")
  const result = await patch('GS-1003', { shoot: '10:00–11:00' })
  assert.equal(result.status, 200); assert.equal(result.body.status, 'Đã đặt lịch'); assert.equal(result.body.paymentStatus, 'Đã cọc 30%')
  assert.equal(result.body.remaining, 483000); assert.equal(result.body.reminders.length, 1)
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM jobs WHERE booking_id='GS-1003'"))[0].n, 2)
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM payments WHERE booking_id='GS-1003'"))[0].n, 1)
})

test('R7 sent reminders are preserved and a new reminder follows an actual reschedule', async () => {
  await sql(app, "UPDATE jobs SET status='Chưa bắt đầu' WHERE booking_id='GS-1001' AND work='Chụp ảnh'")
  await sql(app, "UPDATE reminders SET email_status='Đã gửi' WHERE booking_id='GS-1001'")
  const result = await patch('GS-1001', { date: '2026-10-25', makeup: '13:00–14:00', shoot: '14:00–16:00' })
  assert.equal(result.status, 200); assert.equal(result.body.reminders.length, 2)
  assert.equal(result.body.reminders[0].emailStatus, 'Đã gửi'); assert.equal(result.body.reminders[1].emailStatus, 'Chờ gửi')
})

test('R6 R7 final link requires full payment and completed editing; customer receipt completes the linked conversation', async () => {
  assert.equal((await patch('GS-1001', { finalFileLink: 'https://example.test/final' })).status, 409)
  assert.equal((await patch('GS-1002', { shoot: '10:00–13:00' })).status, 409)
  await sql(app, "UPDATE jobs SET status='Đang làm' WHERE booking_id='GS-1002' AND work='Chỉnh ảnh'")
  assert.equal((await patch('GS-1002', { finalFileLink: 'https://example.test/final' })).status, 409)
  await sql(app, "UPDATE jobs SET status='Hoàn thành' WHERE booking_id='GS-1002' AND work='Chỉnh ảnh'")
  assert.equal((await patch('GS-1002', { finalFileLink: 'https://example.test/final' })).status, 200)
  const received = await customer.post('/api/bookings/GS-1002/receive', {})
  assert.equal(received.status, 200); assert.equal(received.body.status, 'Hoàn thành')
  assert.equal((await sql(app, "SELECT status FROM conversations WHERE id='conv-1002'"))[0].status, 'Hoàn thành')
  assert.equal((await patch('GS-1002', { cancel: true })).status, 409)
})

test('S1 S4 PATCH refuses status jumps, invalid fields and unauthorized callers before writing', async () => {
  for (const body of [{ status: 'Đã đặt lịch' }, { paymentStatus: null }]) assert.equal((await patch('GS-1003', body)).status, 409)
  for (const body of [{}, { amount: 1 }, { shoot: '16:00–14:00' }, { date: '2026-02-30' }, { cancel: false }, { cancel: true, room: 'Phòng A' }, { photographer: 'Hà' }, { finalFileLink: 'javascript:alert(1)' }]) {
    const refused = await patch('GS-1003', body); assert.equal(refused.status, 400); assert.ok(refused.body.error.fields)
  }
  assert.equal((await customer.patch('/api/bookings/GS-1003', { cancel: true })).status, 403)
  assert.equal((await client(app).patch('/api/bookings/GS-1003', { cancel: true })).status, 401)
  assert.equal((await patch('missing', {})).status, 404)
  assert.equal((await patch('GS-1003', { shoot: '10:00–11:00' })).status, 200)
})
