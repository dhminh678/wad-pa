import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'
import { buildSignedReturnParams } from './helpers/vnpay.js'
let app, admin
const point = { date: '2026-10-24', time: '09:00', room: 'Phòng B', staff: ['Mai', 'Tuấn'] }
before(async () => { app = await startApp() })
beforeEach(async () => { await resetDb(); admin = client(app, await login(app, 'thao')) })
after(async () => { await app?.close() })
async function check(body) {
  const result = await admin.post('/api/clash-check', body)
  assert.equal(result.status, 200, JSON.stringify(result.body))
  return result.body
}

test('R1 Mai at 09:00 names the busy range and suggests 13:00 makeup then 14:00 shoot', async () => {
  const busy = await check(point)
  assert.equal(busy.hasClash, true)
  assert.match(busy.reason, /Mai.*08:00–12:00/)
  assert.deepEqual(busy.suggestions[0], { makeup: '13:00–14:00', makeupArtist: 'Mai', shoot: '14:00–16:00', photographer: 'Tuấn', room: 'Phòng B' })
  assert.ok(busy.suggestions.length <= 3)
  for (const slot of busy.suggestions) {
    assert.equal((await check({ date: point.date, ...slot })).hasClash, false)
  }
  assert.equal((await check({ ...point, time: '13:00' })).hasClash, false)
})

test('R1 only booked and completed bookings block people and room; touching ranges are free', async () => {
  const slot = { date: '2026-10-26', time: '09:00–10:00', room: 'Phòng C', staff: ['Tuấn'] }
  assert.equal((await check(slot)).hasClash, false)
  for (const status of ['Đã đặt lịch', 'Hoàn thành']) {
    await sql(app, 'UPDATE bookings SET status=$2 WHERE id=$1', ['GS-1003', status])
    assert.equal((await check(slot)).hasClash, true)
    assert.match((await check({ ...slot, staff: ['Hà'] })).reason, /Phòng C.*09:00–10:00/)
    assert.equal((await check({ ...slot, time: '10:00–11:00' })).hasClash, false)
  }
  await sql(app, "UPDATE bookings SET status='Đã hủy' WHERE id=$1", ['GS-1003'])
  assert.equal((await check(slot)).hasClash, false)
})

test('R1 staff conflicts include their other timed role; room is free during makeup only', async () => {
  await sql(app, "UPDATE users SET skills=ARRAY['photo','edit','makeup'] WHERE id='u-tuan'")
  const overlap = await check({ date: '2026-10-23', makeup: '09:30–10:30', shoot: '11:00–12:00', room: 'Phòng B', makeupArtist: 'Tuấn', photographer: 'Hà' })
  assert.equal(overlap.hasClash, true)
  assert.match(overlap.reason, /Tuấn.*10:00–12:00/)
  assert.equal((await check({ date: '2026-10-23', shoot: '09:00–10:00', room: 'Phòng A', photographer: 'Hà' })).hasClash, false)
})

test('R1 weekend opening differs from weekday and a booking without makeup ignores Mai', async () => {
  assert.equal((await check({ date: '2026-10-24', shoot: '07:30–08:30', room: 'Phòng C', photographer: 'Tuấn' })).hasClash, false)
  const early = await check({ date: '2026-10-23', shoot: '07:30–08:30', room: 'Phòng C', photographer: 'Hà' })
  assert.equal(early.hasClash, true)
  assert.match(early.reason, /08:00–20:00/)
  assert.equal((await check({ date: '2026-10-24', shoot: '09:00–10:00', room: 'Phòng C', photographer: 'Tuấn' })).hasClash, false)
  assert.equal((await check({ date: '2026-10-24', shoot: '19:00–20:00', room: 'Phòng C', photographer: 'Tuấn' })).hasClash, false)
  assert.equal((await check({ date: '2026-10-24', shoot: '19:00–20:01', room: 'Phòng C', photographer: 'Tuấn' })).hasClash, true)
})

test('R1 suggestions honor the package duration and never invent staff or rooms', async () => {
  const result = await check({ ...point, packageId: 'pkg-portrait-cv' })
  assert.equal(result.suggestions[0].shoot, '14:00–15:30')
  for (const slot of result.suggestions) {
    assert.equal(slot.makeupArtist, 'Mai'); assert.equal(slot.photographer, 'Tuấn'); assert.equal(slot.room, point.room)
  }
  await sql(app, 'UPDATE settings SET weekend_closing_min=750 WHERE id=1')
  assert.deepEqual((await check(point)).suggestions, [])
})

test('R1 deposit recheck does not apply opening hours changed after the booking was agreed', async () => {
  const api = client(app, await login(app, 'customer2'))
  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  await sql(app, 'UPDATE settings SET opening_min=720 WHERE id=1')
  const result = await api.post('/api/bookings/GS-1003/payments/confirm', { params: buildSignedReturnParams({ paymentId: started.body.paymentId, bookingId: 'GS-1003', amount: 207000 }) })
  assert.equal(result.status, 200)
  assert.equal(result.body.bookingStatus, 'Đã đặt lịch')
  assert.equal((await check({ date: '2026-10-26', time: '13:00', room: 'Phòng B', staff: ['Tuấn'] })).hasClash, false)
})

test('S1 S4 clash check validates resources and input and only allows Admin', async () => {
  for (const body of [{ ...point, date: '2026-02-30' }, { ...point, staff: [] }, { ...point, staff: ["' OR '1'='1"] }, { ...point, room: 'missing' }, { ...point, time: '16:00–14:00' }, { ...point, extra: true }]) {
    const result = await admin.post('/api/clash-check', body)
    assert.equal(result.status, 400); assert.ok(result.body.error.fields)
  }
  assert.equal((await client(app).post('/api/clash-check', point)).status, 401)
  assert.equal((await client(app, await login(app, 'linh')).post('/api/clash-check', point)).status, 403)
  await check(point)
})
