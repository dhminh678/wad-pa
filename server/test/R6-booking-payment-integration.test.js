// Shared booking writer and payment view handoff (TN §2.4, §2.6, §5.2).
// Receive remains fulfilment's endpoint; test its shared writer on real PostgreSQL.
import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'
import { buildSignedReturnParams } from './helpers/vnpay.js'

const owner = { id: 'u-customer2', role: 'customer' }
const admin = { id: 'u-thao', role: 'admin' }
let app, getById, setState, toView, withTx, listForBooking

before(async () => {
  app = await startApp()
  ;({ getById, setState } = await import('../src/bookings/repo.js'))
  ;({ toView } = await import('../src/bookings/view.js'))
  ;({ withTx } = await import('../src/db/tx.js'))
  ;({ listForBooking } = await import('../src/payments/repo.js'))
})
beforeEach(async () => { await resetDb() })
after(async () => { await app?.close() })

async function view(id, viewer = owner) {
  return toView(app.pool, await getById(app.pool, id), viewer)
}

test('R6 verified remaining payment persists zero due and replay keeps it zero', async () => {
  const api = client(app, await login(app, 'customer2'))
  await sql(app,
    `INSERT INTO payments (id, booking_id, kind, amount, status, expires_at)
     VALUES ($1, $2, 'remaining', 1260000, 'Chờ thanh toán', now() + interval '15 minutes')`,
    ['pay-remaining-integration', 'GS-1001'])
  const params = buildSignedReturnParams({
    paymentId: 'pay-remaining-integration', bookingId: 'GS-1001', kind: 'remaining', amount: 1260000,
  })
  const confirmed = await api.post('/api/bookings/GS-1001/payments/confirm', { params })
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.body.remaining, 0)
  const booking = await getById(app.pool, 'GS-1001')
  assert.equal(booking.payment_status, 'Đã thanh toán đủ')
  assert.equal(booking.remaining_due, 0)
  assert.equal(booking.status, 'Đã đặt lịch')
  assert.equal((await view('GS-1001')).remaining, 0)
  const replay = await api.post('/api/bookings/GS-1001/payments/confirm', { params })
  assert.equal(replay.status, 200)
  assert.equal(replay.body.alreadyProcessed, true)
  assert.equal(replay.body.remaining, 0)
})

test('R6 partial state updates preserve amounts and cancellation leaves conversation open', async () => {
  await login(app, 'thao') // Successful HTTP request; the shared writer has no public endpoint.
  for (const paymentStatus of [undefined, 'Đã nhận cọc, chờ đổi giờ', 'Đã cọc 30%']) {
    const updated = await withTx((db) => setState(db, 'GS-1003', { paymentStatus }))
    assert.equal(updated.remaining_due, 483000)
    assert.equal(updated.status, 'Chờ cọc 30%')
    assert.equal(updated.payment_status, paymentStatus ?? 'Chờ cọc')
  }
  const cancelled = await withTx((db) => setState(db, 'GS-1003', { status: 'Đã hủy' }))
  assert.equal(cancelled.status, 'Đã hủy')
  assert.equal(cancelled.remaining_due, 483000)
  const [conversation] = await sql(app, 'SELECT status FROM conversations WHERE id = $1', ['conv-1003'])
  assert.equal(conversation.status, 'Đã chốt lịch')
  assert.equal(await withTx((db) => setState(db, 'GS-missing', { status: 'Hoàn thành' })), null)
})

test('R6 completing booking completes only its linked conversation and can be repeated', async () => {
  await login(app, 'customer2')
  await sql(app, 'UPDATE bookings SET final_file_link = $2 WHERE id = $1', ['GS-1002', 'https://example.test/final'])
  await withTx(async (db) => {
    const locked = await getById(db, 'GS-1002', { forUpdate: true })
    assert.equal(locked.status, 'Đã đặt lịch')
    assert.equal(locked.payment_status, 'Đã thanh toán đủ')
    assert.ok(locked.final_file_link)
    const updated = await setState(db, locked.id, { status: 'Hoàn thành' })
    assert.equal(updated.status, 'Hoàn thành')
    const { rows: [conversation] } = await db.query('SELECT status FROM conversations WHERE id = $1', [locked.conversation_id])
    assert.equal(conversation.status, 'Hoàn thành')
  })
  assert.equal((await withTx((db) => setState(db, 'GS-1002', { status: 'Hoàn thành' }))).status, 'Hoàn thành')
  const conversations = await sql(app, 'SELECT id, status FROM conversations WHERE id IN ($1, $2) ORDER BY id', ['conv-1001', 'conv-1002'])
  assert.deepEqual(conversations, [{ id: 'conv-1001', status: 'Đã chốt lịch' }, { id: 'conv-1002', status: 'Hoàn thành' }])
})

test('R6 completion rolls back booking and conversation together when the transaction fails', async () => {
  await login(app, 'customer2')
  await assert.rejects(withTx(async (db) => {
    await setState(db, 'GS-1002', { status: 'Hoàn thành' })
    const { rows: [conversation] } = await db.query('SELECT status FROM conversations WHERE id = $1', ['conv-1002'])
    assert.equal(conversation.status, 'Hoàn thành')
    throw new Error('Simulated fulfilment failure')
  }), /Simulated fulfilment failure/)
  assert.equal((await getById(app.pool, 'GS-1002')).status, 'Đã đặt lịch')
  const [conversation] = await sql(app, 'SELECT status FROM conversations WHERE id = $1', ['conv-1002'])
  assert.equal(conversation.status, 'Đã chốt lịch')
})

test('R8 payment list stays an array and owner view resumes the active signed session', async () => {
  const api = client(app, await login(app, 'customer2'))
  const empty = await view('GS-1003')
  assert.deepEqual(empty.payments, [])
  assert.equal(empty.pendingPayment, null)
  assert.equal(empty.depositReceived, false)
  assert.equal(empty.slotNotice, '')
  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  const payments = await listForBooking(app.pool, 'GS-1003', { viewer: owner })
  assert.ok(Array.isArray(payments))
  assert.deepEqual(payments, [{
    id: started.body.paymentId, kind: 'deposit', amount: 207000,
    status: 'Chờ thanh toán', expiresAt: started.body.expiresAt,
  }])
  const current = await view('GS-1003')
  assert.deepEqual(current.payments, payments)
  assert.deepEqual(current.pendingPayment, {
    paymentId: started.body.paymentId, kind: 'deposit', amount: 207000,
    expiresAt: started.body.expiresAt, gatewayUrl: started.body.gatewayUrl,
  })
  assert.match(current.pendingPayment.expiresAt, /\+07:00$/)
  const failed = await api.post('/api/bookings/GS-1003/payments/confirm', { params: buildSignedReturnParams({
    paymentId: started.body.paymentId, bookingId: 'GS-1003', amount: 207000, responseCode: '24',
  }) })
  assert.equal(failed.status, 200)
  assert.equal((await view('GS-1003')).pendingPayment, null)
  assert.equal((await view('GS-1003')).remaining, 483000)
})

test('R4 received deposit awaiting reschedule has a notice until the slot is resolved', async () => {
  await login(app, 'thao')
  await withTx((db) => setState(db, 'GS-1001', { status: 'Chờ cọc 30%', paymentStatus: 'Đã nhận cọc, chờ đổi giờ' }))
  for (const viewer of [owner, admin]) {
    const current = await view('GS-1001', viewer)
    assert.equal(current.depositReceived, true)
    assert.equal(current.slotNotice, 'Đã nhận cọc 540.000đ nhưng lịch vừa bị trùng, studio sẽ liên hệ đổi giờ.')
    assert.equal(current.remaining, 1260000)
  }
  await withTx((db) => setState(db, 'GS-1001', { status: 'Đã đặt lịch', paymentStatus: 'Đã cọc 30%' }))
  assert.equal((await view('GS-1001')).depositReceived, true)
  assert.equal((await view('GS-1001')).slotNotice, '')
  assert.equal((await view('GS-1002')).depositReceived, true)
  await withTx((db) => setState(db, 'GS-1001', { status: 'Đã hủy' }))
  assert.equal((await view('GS-1001')).depositReceived, true)
})

test('S4 only the booking owner gets a pending gateway URL and only Admin gets late receipts', async () => {
  const api = client(app, await login(app, 'customer2'))
  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  for (const viewer of [admin, { id: owner.id, role: 'staff' }, { id: 'u-superadmin', role: 'superadmin' }, { id: 'u-linh', role: 'customer' }, undefined]) {
    const current = await view('GS-1003', viewer ?? null)
    assert.equal(Object.hasOwn(current, 'pendingPayment'), false)
    assert.equal(Object.hasOwn(current, 'lateReceived'), viewer?.role === 'admin')
    assert.equal(JSON.stringify(current).includes('gatewayUrl'), false)
    assert.equal(Object.hasOwn(current.payments[0], 'receivedLate'), viewer?.role === 'admin')
    assert.equal(Object.hasOwn(current.payments[0], 'receivedAt'), viewer?.role === 'admin')
  }
  assert.equal((await view('GS-1003')).pendingPayment.paymentId, started.body.paymentId)
  assert.deepEqual((await view('GS-1003', admin)).lateReceived, [])
})

test('R8 late successful receipt is visible to Admin and does not count as a deposit', async () => {
  const api = client(app, await login(app, 'customer2'))
  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  await sql(app, "UPDATE payments SET expires_at = now() - interval '1 minute' WHERE id = $1", [started.body.paymentId])
  const late = await api.post('/api/bookings/GS-1003/payments/confirm', { params: buildSignedReturnParams({
    paymentId: started.body.paymentId, bookingId: 'GS-1003', amount: 207000,
  }) })
  assert.equal(late.status, 409)
  const customerView = await view('GS-1003')
  assert.equal(customerView.remaining, 483000)
  assert.equal(customerView.depositReceived, false)
  assert.equal(customerView.slotNotice, '')
  assert.equal(customerView.pendingPayment, null)
  assert.equal(Object.hasOwn(customerView, 'lateReceived'), false)
  assert.equal(Object.hasOwn(customerView.payments[0], 'receivedLate'), false)
  const adminView = await view('GS-1003', admin)
  assert.equal(adminView.payments[0].receivedLate, true)
  assert.match(adminView.payments[0].receivedAt, /\+07:00$/)
  assert.deepEqual(adminView.lateReceived, [{
    paymentId: started.body.paymentId, kind: 'deposit', amount: 207000,
    receivedAt: adminView.payments[0].receivedAt,
  }])
})

test('R8 reading a booking expires an abandoned pending session without changing money', async () => {
  const api = client(app, await login(app, 'customer2'))
  const started = await api.post('/api/bookings/GS-1003/deposit/payment', {})
  assert.equal(started.status, 200)
  await sql(app, "UPDATE payments SET expires_at = now() - interval '1 minute' WHERE id = $1", [started.body.paymentId])
  const current = await view('GS-1003')
  assert.equal(current.payments[0].status, 'Thất bại')
  assert.equal(current.pendingPayment, null)
  assert.equal(current.depositReceived, false)
  assert.equal(current.remaining, 483000)
})
