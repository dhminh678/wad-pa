// R8, R3 (gateway amount) and S4 (ownership) for VNPay payment start & confirm.
// Owner: Phúc (docs/api/07-payments.md, TN §2.6).
import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'
import { buildSignedReturnParams, signVnpay } from './helpers/vnpay.js'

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

test('R3 deposit payment computes vnp_Amount on the server and refuses money or scenario fields', async () => {
  const token = await login(app, 'customer2')
  const api = client(app, token)

  const withAmount = await api.post('/api/bookings/GS-1003/deposit/payment', { amount: 1000 })
  assert.equal(withAmount.status, 400)
  assert.equal(withAmount.body.error.code, 'VALIDATION_ERROR')
  assert.ok(withAmount.body.error.fields.amount)

  const withScenario = await api.post('/api/bookings/GS-1003/deposit/payment', { scenario: 'success' })
  assert.equal(withScenario.status, 400)
  assert.equal(withScenario.body.error.code, 'VALIDATION_ERROR')
  assert.ok(withScenario.body.error.fields.scenario)

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  assert.equal(started.body.amount, 207000)
  assert.match(started.body.paymentId, /^pay[0-9a-f]{12}$/)
  assert.ok(started.body.expiresAt)

  const gatewayUrl = new URL(started.body.gatewayUrl)
  assert.equal(gatewayUrl.searchParams.get('vnp_Amount'), '20700000')
  assert.equal(gatewayUrl.searchParams.get('vnp_TmnCode'), process.env.VNP_TMN_CODE)
  assert.equal(gatewayUrl.searchParams.get('vnp_TxnRef'), started.body.paymentId)
  assert.ok(gatewayUrl.searchParams.get('vnp_ExpireDate'))
  assert.ok(gatewayUrl.searchParams.get('vnp_SecureHash'))
})

test('R8 confirm rejects missing, forged, wrong TmnCode and wrong amount signatures without changing state', async () => {
  const token = await login(app, 'customer2')
  const api = client(app, token)

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  const paymentId = started.body.paymentId

  const validParams = buildSignedReturnParams({ paymentId, bookingId: 'GS-1003', amount: 207000 })
  const missingHash = { ...validParams }
  delete missingHash.vnp_SecureHash

  const badCases = [
    missingHash,
    { ...validParams, vnp_SecureHash: '0'.repeat(128) },
    buildSignedReturnParams({ paymentId, bookingId: 'GS-1003', amount: 207000, tmnCode: 'WRONG999' }),
    buildSignedReturnParams({ paymentId, bookingId: 'GS-1003', amount: 1000 }),
  ]

  for (const params of badCases) {
    const res = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
    assert.equal(res.status, 400)
    assert.equal(res.body.error.code, 'INVALID_SIGNATURE')
  }

  const [payment] = await sql(app, 'SELECT status FROM payments WHERE id = $1', [paymentId])
  assert.equal(payment.status, 'Chờ thanh toán')
  const [booking] = await sql(app, 'SELECT status, payment_status FROM bookings WHERE id = $1', ['GS-1003'])
  assert.equal(booking.status, 'Chờ cọc 30%')
  assert.equal(booking.payment_status, 'Chờ cọc')
})

test('R8 confirm is idempotent when the same signed callback arrives twice', async () => {
  const token = await login(app, 'customer2')
  const api = client(app, token)

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1003',
    amount: 207000,
  })

  const first = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(first.status, 200)
  assert.equal(first.body.result, 'success')
  assert.equal(first.body.bookingStatus, 'Đã đặt lịch')
  assert.equal(first.body.paymentStatus, 'Đã cọc 30%')

  const second = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(second.status, 200)
  assert.equal(second.body.alreadyProcessed, true)
  assert.equal(second.body.bookingStatus, 'Đã đặt lịch')

  const jobs = await sql(app, 'SELECT id FROM jobs WHERE booking_id = $1', ['GS-1003'])
  assert.equal(jobs.length, 2)
})

test('R8 failed or cancelled gateway result marks payment failed, leaves booking unchanged and allows retry', async () => {
  const token = await login(app, 'customer2')
  const api = client(app, token)

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)

  const cancelParams = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1003',
    amount: 207000,
    responseCode: '24',
  })
  const confirmed = await api.post('/api/bookings/GS-1003/payments/confirm', { params: cancelParams })
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.body.result, 'failure')
  assert.equal(confirmed.body.bookingStatus, 'Chờ cọc 30%')
  assert.equal(confirmed.body.paymentStatus, 'Chờ cọc')

  const [payment] = await sql(app, 'SELECT status FROM payments WHERE id = $1', [started.body.paymentId])
  assert.equal(payment.status, 'Thất bại')

  const retried = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(retried.status, 200)
  assert.notEqual(retried.body.paymentId, started.body.paymentId)
})

test('R8 expired payment confirmed after deadline records received_late and leaves booking unchanged', async () => {
  const token = await login(app, 'customer2')
  const api = client(app, token)

  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  const paymentId = started.body.paymentId

  await sql(app, "UPDATE payments SET expires_at = now() - interval '1 minute' WHERE id = $1", [paymentId])

  const params = buildSignedReturnParams({ paymentId, bookingId: 'GS-1003', amount: 207000 })
  const late = await api.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(late.status, 409)
  assert.equal(late.body.error.code, 'CONFLICT')

  const [payment] = await sql(app, 'SELECT status, received_late FROM payments WHERE id = $1', [paymentId])
  assert.equal(payment.status, 'Thất bại')
  assert.equal(payment.received_late, true)

  const [booking] = await sql(app, 'SELECT status, payment_status FROM bookings WHERE id = $1', ['GS-1003'])
  assert.equal(booking.status, 'Chờ cọc 30%')
  assert.equal(booking.payment_status, 'Chờ cọc')
})

test('R8 parallel deposit starts on the same booking allow only one pending payment', async () => {
  const token = await login(app, 'customer2')
  const api = client(app, token)

  const [a, b] = await Promise.all([
    api.post('/api/bookings/GS-1003/deposit/payment', {}),
    api.post('/api/bookings/GS-1003/deposit/payment', {}),
  ])
  const statuses = [a.status, b.status].sort((x, y) => x - y)
  assert.deepEqual(statuses, [200, 409])

  const pending = await sql(
    app,
    "SELECT id FROM payments WHERE booking_id = 'GS-1003' AND kind = 'deposit' AND status = 'Chờ thanh toán'",
  )
  assert.equal(pending.length, 1)
})

test('S4 another customer cannot start or confirm payment on someone else\'s booking', async () => {
  const customer2Token = await login(app, 'customer2')
  const linhToken = await login(app, 'linh')
  const c2 = client(app, customer2Token)
  const linh = client(app, linhToken)

  const forbiddenStart = await linh.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(forbiddenStart.status, 403)
  assert.equal(forbiddenStart.body.error.code, 'FORBIDDEN')

  const started = await c2.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1003',
    amount: 207000,
  })
  // Even with a valid signed payload (or tampered hash), non-owner gets 403 before processing.
  assert.equal(signVnpay(params, process.env.VNP_HASH_SECRET), params.vnp_SecureHash)

  const forbiddenConfirm = await linh.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(forbiddenConfirm.status, 403)
  assert.equal(forbiddenConfirm.body.error.code, 'FORBIDDEN')

  const ok = await c2.post('/api/bookings/GS-1003/payments/confirm', { params })
  assert.equal(ok.status, 200)
})
