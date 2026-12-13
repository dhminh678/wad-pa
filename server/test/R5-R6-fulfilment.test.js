// R5 (photo selection), R6 (70% remaining payment order of steps), R3 (server amount), S4 (ownership).
// Owner: Phúc (docs/api/07-payments.md, TN §2.6, §2.9).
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

test('R5 PUT /api/bookings/:id/selection validates non-empty, unique, in-booking photos and maxEditedPhotos limit', async () => {
  const api = client(app, await login(app, 'customer2'))

  const empty = await api.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: [] })
  assert.equal(empty.status, 400)
  assert.equal(empty.body.error.code, 'VALIDATION_ERROR')
  assert.ok(empty.body.error.fields.selectedPhotoIds)

  const duplicate = await api.put('/api/bookings/GS-1001/selection', {
    selectedPhotoIds: ['photo-1001-1', 'photo-1001-1'],
  })
  assert.equal(duplicate.status, 400)
  assert.equal(duplicate.body.error.code, 'VALIDATION_ERROR')
  assert.ok(duplicate.body.error.fields.selectedPhotoIds)

  const foreignPhoto = await api.put('/api/bookings/GS-1001/selection', {
    selectedPhotoIds: ['photo-1002-1'],
  })
  assert.equal(foreignPhoto.status, 400)
  assert.equal(foreignPhoto.body.error.code, 'VALIDATION_ERROR')
  assert.ok(foreignPhoto.body.error.fields.selectedPhotoIds)

  // Add 28 extra photos to GS-1001 (total 31 previews, maxEditedPhotos = 30).
  const extraIds = []
  for (let i = 4; i <= 31; i++) {
    const id = `photo-1001-${i}`
    extraIds.push(id)
    await sql(
      app,
      `INSERT INTO photos (id, booking_id, title, url, uploaded_by)
       VALUES ($1, 'GS-1001', $2, '/assets/images/TotNghiep.jpg', 'u-tuan')`,
      [id, `Ảnh preview ${i}`],
    )
  }
  const all31 = ['photo-1001-1', 'photo-1001-2', 'photo-1001-3', ...extraIds]
  const overLimit = await api.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: all31 })
  assert.equal(overLimit.status, 400)
  assert.equal(overLimit.body.error.code, 'VALIDATION_ERROR')
  assert.ok(overLimit.body.error.fields.selectedPhotoIds)

  const exact30 = await api.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: all31.slice(0, 30) })
  assert.equal(exact30.status, 200)
  assert.equal(exact30.body.selectedPhotoIds.length, 30)

  // Customer can re-save a different valid selection multiple times before 70% payment.
  const firstSave = await api.put('/api/bookings/GS-1001/selection', {
    selectedPhotoIds: ['photo-1001-1'],
  })
  assert.equal(firstSave.status, 200)
  assert.deepEqual(firstSave.body.selectedPhotoIds, ['photo-1001-1'])

  const secondSave = await api.put('/api/bookings/GS-1001/selection', {
    selectedPhotoIds: ['photo-1001-1', 'photo-1001-2'],
  })
  assert.equal(secondSave.status, 200)
  assert.deepEqual(secondSave.body.selectedPhotoIds, ['photo-1001-1', 'photo-1001-2'])

  const view = await api.get('/api/bookings/GS-1001')
  assert.equal(view.status, 200)
  assert.deepEqual(view.body.selectedPhotoIds, ['photo-1001-1', 'photo-1001-2'])
})

test('R5 selection is locked after full payment, cancelled, completed or before deposit', async () => {
  const api = client(app, await login(app, 'customer2'))

  // Genuine 200 save before state locks.
  const ok = await api.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: ['photo-1001-1'] })
  assert.equal(ok.status, 200)

  // Already paid 70% (GS-1002).
  const paid = await api.put('/api/bookings/GS-1002/selection', { selectedPhotoIds: ['photo-1002-1'] })
  assert.equal(paid.status, 409)
  assert.equal(paid.body.error.code, 'CONFLICT')

  // Before deposit (GS-1003, Chờ cọc 30%).
  await sql(
    app,
    `INSERT INTO photos (id, booking_id, title, url, uploaded_by)
     VALUES ('photo-1003-1', 'GS-1003', 'Preview 1003', '/assets/images/ChanDung.jpg', 'u-tuan')`,
  )
  const beforeDeposit = await api.put('/api/bookings/GS-1003/selection', { selectedPhotoIds: ['photo-1003-1'] })
  assert.equal(beforeDeposit.status, 409)
  assert.equal(beforeDeposit.body.error.code, 'CONFLICT')

  // Cancelled booking.
  await sql(app, "UPDATE bookings SET status = 'Đã hủy' WHERE id = 'GS-1001'")
  const cancelled = await api.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: ['photo-1001-2'] })
  assert.equal(cancelled.status, 409)
  assert.equal(cancelled.body.error.code, 'CONFLICT')
})

test('R6 remaining payment requires completed shoot job, saved photo selection, refuses money/scenario fields and prevents parallel sessions', async () => {
  const api = client(app, await login(app, 'customer2'))

  const withAmount = await api.post('/api/bookings/GS-1001/payments/remaining', { amount: 1000 })
  assert.equal(withAmount.status, 400)
  assert.equal(withAmount.body.error.code, 'VALIDATION_ERROR')
  assert.ok(withAmount.body.error.fields.amount)

  const withScenario = await api.post('/api/bookings/GS-1001/payments/remaining', { scenario: 'success' })
  assert.equal(withScenario.status, 400)
  assert.equal(withScenario.body.error.code, 'VALIDATION_ERROR')
  assert.ok(withScenario.body.error.fields.scenario)

  // No photo selected yet -> 409.
  const noSelection = await api.post('/api/bookings/GS-1001/payments/remaining', {})
  assert.equal(noSelection.status, 409)
  assert.equal(noSelection.body.error.code, 'CONFLICT')

  const saved = await api.put('/api/bookings/GS-1001/selection', {
    selectedPhotoIds: ['photo-1001-1', 'photo-1001-2'],
  })
  assert.equal(saved.status, 200)

  // Shoot job not Hoàn thành -> 409.
  await sql(app, "UPDATE jobs SET status = 'Đang làm' WHERE id = 'job-1001-photo'")
  const shootNotDone = await api.post('/api/bookings/GS-1001/payments/remaining', {})
  assert.equal(shootNotDone.status, 409)
  assert.equal(shootNotDone.body.error.code, 'CONFLICT')

  await sql(app, "UPDATE jobs SET status = 'Hoàn thành' WHERE id = 'job-1001-photo'")

  // Unpaid deposit -> 409; already paid full -> 409.
  assert.equal((await api.post('/api/bookings/GS-1003/payments/remaining', {})).status, 409)
  assert.equal((await api.post('/api/bookings/GS-1002/payments/remaining', {})).status, 409)

  // Two parallel starts on GS-1001 allow only one pending remaining payment.
  const [a, b] = await Promise.all([
    api.post('/api/bookings/GS-1001/payments/remaining', {}),
    api.post('/api/bookings/GS-1001/payments/remaining', {}),
  ])
  const sorted = [a, b].sort((x, y) => x.status - y.status)
  assert.deepEqual(sorted.map((r) => r.status), [200, 409])
  assert.equal(sorted[0].body.amount, 1260000)
  assert.equal(new URL(sorted[0].body.gatewayUrl).searchParams.get('vnp_Amount'), '126000000')
})

test('R6 remaining payment accepts optional selectedPhotoIds and confirmed 70% locks selection, zeroes remaining and unlocks edit job', async () => {
  const c2 = client(app, await login(app, 'customer2'))
  const tuan = client(app, await login(app, 'tuan'))

  const started = await c2.post('/api/bookings/GS-1001/payments/remaining', {
    selectedPhotoIds: ['photo-1001-1', 'photo-1001-3'],
  })
  assert.equal(started.status, 200)
  assert.equal(started.body.amount, 1260000)

  const params = buildSignedReturnParams({
    paymentId: started.body.paymentId,
    bookingId: 'GS-1001',
    kind: 'remaining',
    amount: 1260000,
  })
  const confirmed = await c2.post('/api/bookings/GS-1001/payments/confirm', { params })
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.body.result, 'success')
  assert.equal(confirmed.body.paymentStatus, 'Đã thanh toán đủ')
  assert.equal(confirmed.body.remaining, 0)

  const view = await c2.get('/api/bookings/GS-1001')
  assert.equal(view.status, 200)
  assert.equal(view.body.remaining, 0)
  assert.equal(view.body.paymentStatus, 'Đã thanh toán đủ')
  assert.deepEqual(view.body.selectedPhotoIds, ['photo-1001-1', 'photo-1001-3'])

  // Selection is locked after 70% payment.
  const lockedSelection = await c2.put('/api/bookings/GS-1001/selection', {
    selectedPhotoIds: ['photo-1001-2'],
  })
  assert.equal(lockedSelection.status, 409)

  // Photo job is locked after 70%, while Edit job is unlocked.
  assert.equal((await tuan.patch('/api/staff/jobs/job-1001-photo', { status: 'Đang làm' })).status, 409)
  assert.equal((await tuan.patch('/api/staff/jobs/job-1001-edit', { status: 'Đang làm' })).status, 200)
})

test("S4 another customer cannot save selection or start remaining payment on someone else's booking", async () => {
  const linh = client(app, await login(app, 'linh'))
  const c2 = client(app, await login(app, 'customer2'))

  assert.equal((await linh.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: ['photo-1001-1'] })).status, 403)
  assert.equal((await linh.post('/api/bookings/GS-1001/payments/remaining', { selectedPhotoIds: ['photo-1001-1'] })).status, 403)

  assert.equal((await c2.put('/api/bookings/GS-1001/selection', { selectedPhotoIds: ['photo-1001-1'] })).status, 200)
  assert.equal((await c2.post('/api/bookings/GS-1001/payments/remaining', {})).status, 200)
})
