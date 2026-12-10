// R6/S4: exercise receipt through the real mounted HTTP endpoint and PostgreSQL.
import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'

const receiptPath = '/api/bookings/GS-1002/receive'
const finalLink = 'https://example.test/final/GS-1002'
let app
before(async () => { app = await startApp() })
beforeEach(async () => { await resetDb() })
after(async () => { await app?.close() })

async function ready() {
  // Admin PATCH is still scaffold. Arrange only the final link missing from seed.
  await sql(app, 'UPDATE bookings SET final_file_link = $2 WHERE id = $1', ['GS-1002', finalLink])
  return client(app, await login(app, 'customer2'))
}

async function states() {
  return sql(app,
    `SELECT b.id, b.status, b.payment_status, b.remaining_due, c.status AS conversation_status
       FROM bookings b JOIN conversations c ON c.id = b.conversation_id
      ORDER BY b.id`)
}

async function assertReceived(api, body) {
  const received = await api.post(receiptPath, body)
  assert.equal(received.status, 200)
  assert.equal(received.body.id, 'GS-1002')
  assert.equal(received.body.conversationId, 'conv-1002')
  assert.equal(received.body.status, 'Hoàn thành')
  assert.equal(received.body.paymentStatus, 'Đã thanh toán đủ')
  assert.equal(received.body.remaining, 0)
  assert.equal(received.body.finalFileLink, finalLink)
  assert.ok(Array.isArray(received.body.payments))
  assert.equal(received.body.pendingPayment, null)
  assert.equal(Object.hasOwn(received.body, 'lateReceived'), false)
  const booking = (await states()).find(row => row.id === 'GS-1002')
  assert.equal(booking.status, 'Hoàn thành')
  assert.equal(booking.conversation_status, 'Hoàn thành')
  return received
}

test('R6 HTTP receive completes the paid booking and only its linked conversation; replay is refused', async () => {
  const api = await ready()
  const initial = await states()
  await assertReceived(api) // Contract permits an omitted body.
  const afterReceive = await states()
  assert.deepEqual(afterReceive.filter(row => row.id !== 'GS-1002'), initial.filter(row => row.id !== 'GS-1002'))
  const replay = await api.post(receiptPath, {})
  assert.equal(replay.status, 409)
  assert.equal(replay.body.error.code, 'CONFLICT')
  assert.deepEqual(await states(), afterReceive)
})

test('R6 HTTP receive refuses missing payment, link or booked state without changing either state', async () => {
  const api = await ready()
  const cases = [
    ['Đã đặt lịch', 'Đã cọc 30%', finalLink],
    ['Đã đặt lịch', 'Đã thanh toán đủ', ''],
    ['Đã đặt lịch', 'Đã thanh toán đủ', '   '],
    ['Chờ cọc 30%', 'Đã thanh toán đủ', finalLink],
    ['Đã hủy', 'Đã thanh toán đủ', finalLink],
    ['Hoàn thành', 'Đã thanh toán đủ', finalLink],
  ]
  for (const [status, paymentStatus, link] of cases) {
    await sql(app,
      'UPDATE bookings SET status = $2, payment_status = $3, final_file_link = $4 WHERE id = $1',
      ['GS-1002', status, paymentStatus, link])
    const initial = await states()
    const refused = await api.post(receiptPath, {})
    assert.equal(refused.status, 409)
    assert.equal(refused.body.error.code, 'CONFLICT')
    assert.deepEqual(await states(), initial)
  }
  await sql(app, "UPDATE bookings SET status = 'Đã đặt lịch' WHERE id = $1", ['GS-1002'])
  await assertReceived(api, {})
})

test('S4 HTTP receive requires the booking customer and refuses missing bookings', async () => {
  const api = await ready()
  const initial = await states()
  assert.equal((await client(app).post(receiptPath, {})).status, 401)
  for (const name of ['linh', 'thao', 'mai', 'superadmin']) {
    const refused = await client(app, await login(app, name)).post(receiptPath, {})
    assert.equal(refused.status, 403)
    assert.equal(refused.body.error.code, 'FORBIDDEN')
    assert.deepEqual(await states(), initial)
  }
  const missing = await api.post('/api/bookings/GS-missing/receive', {})
  assert.equal(missing.status, 404)
  assert.equal(missing.body.error.code, 'NOT_FOUND')
  assert.deepEqual(await states(), initial)
  await assertReceived(api, {})
})

test('R6 HTTP receive validates body, path and query before completing the booking', async () => {
  const api = await ready()
  const initial = await states()
  for (const body of [{ status: 'Hoàn thành' }, { paymentStatus: 'Đã thanh toán đủ' }, { amount: 0 }, [], 'paid']) {
    const refused = await api.post(receiptPath, body)
    assert.equal(refused.status, 400)
    assert.equal(refused.body.error.code, 'VALIDATION_ERROR')
    assert.deepEqual(await states(), initial)
  }
  const invalidId = await api.post('/api/bookings/GS%27bad/receive', {})
  assert.equal(invalidId.status, 400)
  assert.ok(invalidId.body.error.fields.id)
  const query = await api.post(`${receiptPath}?status=HoanThanh`, {})
  assert.equal(query.status, 400)
  assert.ok(query.body.error.fields.status)
  const brokenJson = await api.send('POST', receiptPath, { raw: '{', headers: { 'Content-Type': 'application/json' } })
  assert.equal(brokenJson.status, 400)
  assert.deepEqual(await states(), initial)
  await assertReceived(api, {})
})

test('R6 concurrent HTTP receipts allow one success and persist matching completed states', async () => {
  const api = await ready()
  const responses = await Promise.all([api.post(receiptPath, {}), api.post(receiptPath, {})])
  assert.deepEqual(responses.map(response => response.status).sort((a, b) => a - b), [200, 409])
  assert.equal(responses.find(response => response.status === 200).body.status, 'Hoàn thành')
  assert.equal(responses.find(response => response.status === 409).body.error.code, 'CONFLICT')
  const booking = (await states()).find(row => row.id === 'GS-1002')
  assert.equal(booking.status, 'Hoàn thành')
  assert.equal(booking.conversation_status, 'Hoàn thành')
})

test('R6 HTTP receive rolls back the booking when the linked conversation update fails', async () => {
  const api = await ready()
  const initial = await states()
  await sql(app, `CREATE FUNCTION reject_test_completion() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.status = 'Hoàn thành' THEN RAISE EXCEPTION 'Simulated conversation write failure'; END IF;
      RETURN NEW;
    END $$`)
  await sql(app, `CREATE TRIGGER reject_test_completion BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION reject_test_completion()`)
  const refused = await api.post(receiptPath, {})
  assert.equal(refused.status, 500)
  assert.deepEqual(refused.body, { error: { code: 'INTERNAL_ERROR', message: 'Máy chủ gặp lỗi, vui lòng thử lại sau.' } })
  assert.deepEqual(await states(), initial)
  await sql(app, 'DROP TRIGGER reject_test_completion ON conversations')
  await sql(app, 'DROP FUNCTION reject_test_completion()')
  await assertReceived(api, {})
})
