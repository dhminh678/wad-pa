import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, startApp } from './helpers.js'
let app, admin, customer
before(async () => { app = await startApp() })
beforeEach(async () => { await resetDb(); admin = client(app, await login(app, 'thao')); customer = client(app, await login(app, 'customer2')) })
after(async () => { await app?.close() })

test('R2 repeating an old wish after agreeing a different proposal invalidates that agreement', async () => {
  const wish = { shootType: 'Chân dung/CV', packageId: 'pkg-portrait-basic', preferredDate: '2026-10-28', preferredTime: '13:00', extras: [] }
  const created = await customer.post('/api/conversations/current/request', wish)
  assert.equal(created.status, 201)
  const id = created.body.conversationId
  const proposal = await admin.post(`/api/conversations/${id}/proposal`, { date: wish.preferredDate, shoot: '14:00–15:00', room: 'Phòng B', photographer: 'Tuấn' })
  assert.equal(proposal.status, 200)
  assert.equal((await customer.post(`/api/conversations/${id}/agree`, { proposalId: proposal.body.proposalId, decision: 'agree' })).status, 200)
  assert.equal((await customer.post(`/api/conversations/${id}/request`, wish)).status, 201)
  const current = (await customer.get('/api/conversations')).body.items.find(item => item.id === id)
  assert.equal(current.proposal.status, 'superseded')
  assert.equal(current.canCreateBooking, false)
  assert.equal(current.createBookingBlockedReason, 'Khách đã gửi yêu cầu đổi giờ')
})

test('R2 selecting a package for a legacy agreement requires a fresh proposal', async () => {
  const linh = client(app, await login(app, 'linh'))
  assert.equal((await linh.post('/api/conversations/conv-linh/agree', { proposalId: 'proposal-linh', decision: 'agree' })).status, 200)
  const result = await linh.post('/api/conversations/conv-linh/request', {
    shootType: 'Chân dung/CV', packageId: 'pkg-portrait-cv', preferredDate: '2026-10-24', preferredTime: '13:00', extras: [],
  })
  assert.equal(result.status, 201)
  const current = (await linh.get('/api/conversations')).body.items[0]
  assert.equal(current.proposal.status, 'superseded')
  assert.equal(current.canCreateBooking, false)
})
