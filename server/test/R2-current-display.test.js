import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, startApp } from './helpers.js'

let app
before(async () => { app = await startApp() })
after(async () => { await app?.close() })

test('R2 current display order follows latest messages even after a proposal updates an older thread', async () => {
  await resetDb()
  const customer = client(app, await login(app, 'customer2'))
  const admin = client(app, await login(app, 'thao'))
  const body = { shootType: 'Chân dung/CV', packageId: 'pkg-portrait-basic', preferredDate: '2026-10-28', preferredTime: '13:00', extras: [] }
  const first = await customer.post('/api/conversations/conv-1001/request', body)
  const second = await customer.post('/api/conversations/conv-1002/request', body)
  assert.equal(first.status, 201)
  assert.equal(second.status, 201)
  assert.notEqual(first.body.conversationId, second.body.conversationId)
  const proposed = await admin.post(`/api/conversations/${first.body.conversationId}/proposal`, {
    date: '2026-10-28', shoot: '13:00–14:00', room: 'Phòng B', photographer: 'Tuấn', packageId: 'pkg-portrait-basic',
  })
  assert.equal(proposed.status, 200)
  const listed = await customer.get('/api/conversations')
  assert.equal(listed.status, 200)
  const displayed = listed.body.items.find(item => !item.bookingId && item.status !== 'Hoàn thành')
  assert.equal(displayed.id, second.body.conversationId, 'proposal updates must not outrank a newer message')
  const sent = await customer.post('/api/conversations/current/messages', { text: 'Phản hồi thread đang xem' })
  assert.equal(sent.status, 200)
  assert.equal(sent.body.conversationId, displayed.id)
  const filtered = await customer.get('/api/conversations?status=' + encodeURIComponent('Chưa trả lời'))
  assert.equal(filtered.status, 200)
  assert.ok(filtered.body.items.every(item => item.customerId === 'u-customer2' && item.status === 'Chưa trả lời'))
})
