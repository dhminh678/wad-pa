import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, sql, startApp } from './helpers.js'
let app, admin, linh, customer2
const createBody = { conversationId: 'conv-linh', customerId: 'u-linh', packageId: 'pkg-premium', agreedMakeup: '13:00–14:00', agreedShoot: '14:00–16:00', room: 'Phòng B' }
const proposal = { date: '2026-10-24', makeup: '13:00–14:00', shoot: '14:00–16:00', room: 'Phòng B', makeupArtist: 'Mai', photographer: 'Tuấn' }
before(async () => { app = await startApp() })
beforeEach(async () => {
  await resetDb()
  admin = client(app, await login(app, 'thao')); linh = client(app, await login(app, 'linh')); customer2 = client(app, await login(app, 'customer2'))
})
after(async () => { await app?.close() })
async function list(api = admin) {
  const result = await api.get('/api/conversations'); assert.equal(result.status, 200); return result.body.items
}
async function agree(id = 'conv-linh', proposalId = 'proposal-linh', api = linh) {
  const response = await api.post(`/api/conversations/${id}/agree`, { proposalId, decision: 'agree' })
  assert.equal(response.status, 200, JSON.stringify(response.body)); return response.body
}
async function request(api = customer2, overrides = {}, id = 'current') {
  const response = await api.post(`/api/conversations/${id}/request`, { shootType: 'Chân dung/CV', packageId: 'pkg-portrait-basic', preferredDate: '2026-10-28', preferredTime: '13:00', extras: [], ...overrides })
  assert.equal(response.status, 201, JSON.stringify(response.body)); return response.body
}

test('R2 create requires agreement and creates GS-1024 once with server money and no jobs/reminders/photos', async () => {
  assert.equal((await admin.post('/api/bookings', createBody)).status, 409)
  assert.equal((await list(linh))[0].canCreateBooking, false)
  await agree()
  assert.equal((await list(linh))[0].canCreateBooking, true)
  const result = await admin.post('/api/bookings', createBody)
  assert.equal(result.status, 201, JSON.stringify(result.body))
  assert.equal(result.body.id, 'GS-1024'); assert.equal(result.body.status, 'Chờ cọc 30%')
  assert.equal(result.body.total, 1800000); assert.equal(result.body.deposit, 540000); assert.equal(result.body.remaining, 1260000)
  assert.deepEqual(result.body.assignments, { makeupArtist: 'Mai', photographer: 'Tuấn', editor: 'Tuấn' })
  for (const field of ['payments', 'reminders', 'previewPhotos']) assert.deepEqual(result.body[field], [])
  assert.equal((await admin.post('/api/bookings', createBody)).status, 409)
  assert.equal((await list(linh))[0].canCreateBooking, false)
  assert.equal((await admin.post('/api/conversations/conv-linh/proposal', proposal)).status, 409)
})

test('R2 concurrent creates from one agreed proposal produce one booking and a 409', async () => {
  await agree()
  const results = await Promise.all([admin.post('/api/bookings', createBody), admin.post('/api/bookings', createBody)])
  assert.deepEqual(results.map(item => item.status).sort(), [201, 409])
  assert.equal((await sql(app, "SELECT count(*)::int AS n FROM bookings WHERE conversation_id='conv-linh'"))[0].n, 1)
})

test('R2 replacing pending or agreed proposals preserves superseded history and rejects old replies', async () => {
  const second = await admin.post('/api/conversations/conv-linh/proposal', proposal)
  assert.equal(second.status, 200); assert.equal(second.body.proposalId, 'proposal-linh-2')
  assert.equal((await linh.post('/api/conversations/conv-linh/agree', { proposalId: 'proposal-linh', decision: 'agree' })).status, 409)
  await agree('conv-linh', second.body.proposalId)
  const third = await admin.post('/api/conversations/conv-linh/proposal', { ...proposal, shoot: '15:00–17:00' })
  assert.equal(third.status, 200); assert.equal(third.body.proposalId, 'proposal-linh-3')
  const conversation = (await list(linh))[0]
  assert.equal(conversation.status, 'Đang tư vấn'); assert.equal(conversation.canCreateBooking, false)
  assert.deepEqual(conversation.proposals.map(item => item.status), ['superseded', 'superseded', 'pending'])
  assert.equal((await admin.post('/api/bookings', createBody)).status, 409)
  await agree('conv-linh', third.body.proposalId)
  assert.equal((await linh.post('/api/conversations/conv-linh/agree', { proposalId: third.body.proposalId, decision: 'decline' })).status, 409)
})

test('R2 routing current prioritizes an open conversation; pinned chat and new requests respect booking links', async () => {
  const first = await request()
  assert.equal(first.conversationId, 'conv-100'); assert.equal(first.status, 'Chưa trả lời')
  const message = await customer2.post('/api/conversations/current/messages', { text: 'Chào studio' })
  assert.equal(message.status, 200); assert.equal(message.body.conversationId, first.conversationId)
  const pinned = await customer2.post('/api/conversations/conv-1003/messages', { text: 'Hỏi booking cũ' })
  assert.equal(pinned.status, 200); assert.equal(pinned.body.conversationId, 'conv-1003')
  assert.equal((await request()).conversationId, first.conversationId)
  const newRequest = await request(customer2, {}, 'conv-1003')
  assert.notEqual(newRequest.conversationId, 'conv-1003')
  await sql(app, "UPDATE conversations SET status='Hoàn thành' WHERE id=$1", [newRequest.conversationId])
  const reopened = await customer2.post(`/api/conversations/${newRequest.conversationId}/messages`, { text: 'Lần chụp tiếp theo' })
  assert.equal(reopened.status, 200); assert.notEqual(reopened.body.conversationId, newRequest.conversationId)
})

test('R2 current chat falls back to the latest booked conversation and parallel first chats create one open thread', async () => {
  const fallback = await customer2.post('/api/conversations/current/messages', { text: 'Hỏi lịch cũ' })
  assert.equal(fallback.status, 200); assert.equal(fallback.body.conversationId, 'conv-1003')
  await sql(app, "UPDATE conversations SET status='Hoàn thành' WHERE customer_id='u-customer2'")
  const results = await Promise.all([customer2.post('/api/conversations/current/messages', { text: 'Một' }), customer2.post('/api/conversations/current/messages', { text: 'Hai' })])
  assert.deepEqual(results.map(item => item.status), [200, 200])
  assert.equal(results[0].body.conversationId, results[1].body.conversationId)
  const conversation = (await list(customer2)).find(item => item.id === results[0].body.conversationId)
  assert.equal(conversation.messages.length, 2); assert.equal(conversation.status, 'Chưa trả lời')
})

test('R2 booking request refuses busy staff without writing and ignores opening hours for wishes', async () => {
  const before = await sql(app, 'SELECT count(*)::int AS n FROM messages')
  const busy = await linh.post('/api/conversations/conv-linh/request', { shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-premium', preferredDate: '2026-10-24', preferredTime: '09:00', extras: ['Makeup'] })
  assert.equal(busy.status, 409); assert.match(busy.body.error.message, /Mai.*08:00–12:00/)
  assert.deepEqual(await sql(app, 'SELECT count(*)::int AS n FROM messages'), before)
  const early = await request(linh, { packageId: 'pkg-premium', preferredDate: '2026-10-24', preferredTime: '07:00', extras: ['Makeup'] }, 'conv-linh')
  assert.equal(early.conversationId, 'conv-linh')
})

test('R2 changed request supersedes agreement but costume-only additions preserve it', async () => {
  const body = { shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-premium', preferredDate: '2026-10-24', preferredTime: '13:00', extras: [] }
  await request(linh, body, 'conv-linh')
  const proposed = await admin.post('/api/conversations/conv-linh/proposal', { ...proposal, packageId: 'pkg-premium' })
  assert.equal(proposed.status, 200); await agree('conv-linh', proposed.body.proposalId)
  await request(linh, { ...body, extras: ['Thuê trang phục'] }, 'conv-linh')
  assert.equal((await list(linh))[0].proposal.status, 'agreed')
  await request(linh, { ...body, preferredTime: '14:00' }, 'conv-linh')
  const changed = (await list(linh))[0]
  assert.equal(changed.proposal.status, 'superseded'); assert.equal(changed.canCreateBooking, false)
  assert.equal(changed.createBookingBlockedReason, 'Khách đã gửi yêu cầu đổi giờ')
  assert.equal((await admin.post('/api/bookings', createBody)).status, 409)
})

test('R3 per-person booking computes totals from headcount, has no makeup and snapshots its unit price', async () => {
  const thread = await request(customer2, { packageId: 'pkg-yearbook-class', headcount: 10 })
  const proposed = await admin.post(`/api/conversations/${thread.conversationId}/proposal`, { date: '2026-10-28', shoot: '13:00–16:00', room: 'Phòng B', photographer: 'Tuấn', packageId: 'pkg-yearbook-class' })
  assert.equal(proposed.status, 200); await agree(thread.conversationId, proposed.body.proposalId, customer2)
  const body = { conversationId: thread.conversationId, customerId: 'u-customer2', packageId: 'pkg-yearbook-class', agreedShoot: '13:00–16:00', room: 'Phòng B' }
  for (const headcount of [undefined, 0, 61, 1.5]) assert.equal((await admin.post('/api/bookings', { ...body, ...(headcount === undefined ? {} : { headcount }) })).status, 400)
  const result = await admin.post('/api/bookings', { ...body, headcount: 10 })
  assert.equal(result.status, 201, JSON.stringify(result.body))
  assert.equal(result.body.total, 3500000); assert.equal(result.body.deposit, 1050000); assert.equal(result.body.remaining, 2450000)
  assert.equal(result.body.headcount, 10); assert.equal(result.body.unitPrice, 350000); assert.equal(result.body.assignments.makeupArtist, null)
  assert.equal(result.body.maxEditedPhotos, 40)
  await sql(app, "UPDATE packages SET price=450000 WHERE id='pkg-yearbook-class'")
  assert.equal((await customer2.get(`/api/bookings/${result.body.id}`)).body.unitPrice, 350000)
})

test('R3 booking refuses client money, mismatched schedule/customer/duration/staff and preserves fixed pricing', async () => {
  await agree()
  for (const extra of [{ price: 1 }, { amount: 1 }, { customerId: 'u-customer2' }, { agreedShoot: '14:00–15:00' }, { photographer: 'Hà' }, { editor: 'Mai' }]) {
    const result = await admin.post('/api/bookings', { ...createBody, ...extra })
    assert.ok([400, 409].includes(result.status), JSON.stringify(result.body))
  }
  const result = await admin.post('/api/bookings', createBody)
  assert.equal(result.status, 201); assert.equal(result.body.unitPrice, null); assert.equal(result.body.headcount, null)
})

test('S1 S4 lists whitelist filters/sort and enforce ownership before body validation', async () => {
  assert.equal((await customer2.get('/api/conversations')).body.items.length, 3)
  assert.equal((await linh.get('/api/conversations')).body.items.length, 1)
  assert.equal((await customer2.post('/api/conversations/conv-linh/messages', { text: '' })).status, 403)
  assert.equal((await customer2.post('/api/conversations/conv-linh/agree', {})).status, 403)
  assert.equal((await linh.get('/api/bookings/GS-1001')).status, 403)
  assert.equal((await linh.post('/api/bookings', createBody)).status, 403)
  assert.equal((await admin.get('/api/bookings/missing')).status, 404)
  for (const path of ["/api/conversations?status=%27%20OR%201=1", '/api/conversations?status[x]=1', '/api/bookings?sort=remaining', '/api/bookings?status=bad', '/api/bookings?sort=desc;DROP%20TABLE%20users']) {
    const result = await admin.get(path); assert.equal(result.status, 400); assert.ok(result.body.error.fields)
  }
  const sorted = await customer2.get('/api/bookings?sort=-date')
  assert.equal(sorted.status, 200); assert.deepEqual(sorted.body.items.map(item => item.id), ['GS-1003', 'GS-1001', 'GS-1002'])
  assert.ok(sorted.body.items.every(item => item.customerId === 'u-customer2'))
  assert.equal((await admin.get('/api/conversations?status=Đã%20chốt%20lịch')).body.items.length, 3)
  await agree(); assert.equal((await admin.post('/api/bookings', createBody)).status, 201)
})
