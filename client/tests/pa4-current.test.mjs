import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, login, resetDb, startApp } from '../../server/test/helpers.js'
import { openPage, sessionFor, until } from './helpers/pa4-dom.mjs'

let app, customer, page, first, second
before(async () => { app = await startApp() })
beforeEach(async () => {
  await page?.close()
  await resetDb()
  const session = await sessionFor(app, 'customer2')
  customer = client(app, session.token)
  const request = { shootType: 'Chân dung/CV', packageId: 'pkg-portrait-basic', preferredDate: '2026-10-28', preferredTime: '13:00', extras: [] }
  first = await customer.post('/api/conversations/conv-1001/request', request)
  second = await customer.post('/api/conversations/conv-1002/request', request)
  assert.equal(first.status, 201)
  assert.equal(second.status, 201)
  const marked = await customer.post(`/api/conversations/${second.body.conversationId}/messages`, { text: 'ĐANG XEM THREAD B' })
  assert.equal(marked.status, 200)
  page = await openPage(app, session)
  await until(() => page.document.querySelector('.msg-list')?.textContent.includes('ĐANG XEM THREAD B'), 'current displays B')
  assert.equal(page.document.getElementById('customer-thread').value, 'current')
})
after(async () => { await page?.close(); await app?.close() })

test('R2 current chat stays on the displayed thread when another thread receives a newer message', async () => {
  const newer = await customer.post(`/api/conversations/${first.body.conversationId}/messages`, { text: 'Tin mới ở A từ tab khác' })
  assert.equal(newer.status, 200)
  await page.field('customer-chat-message', 'Trả lời B đang xem')
  page.submit('customer-chat-message')
  const sent = await until(() => page.requests.find(item => item.method === 'POST' && item.path.endsWith('/messages') && item.status), 'chat saved')
  assert.equal(sent.status, 200)
  assert.equal(sent.body.conversationId, second.body.conversationId)
  assert.equal(page.errors.length, 0, page.errors.join('\n'))
})

test('R2 current request stays on the displayed unbooked thread after another thread becomes newer', async () => {
  const otherTab = client(app, await login(app, 'customer2'))
  assert.equal((await otherTab.post(`/api/conversations/${first.body.conversationId}/messages`, { text: 'Tin mới ở A' })).status, 200)
  await page.field('request-packageId', 'pkg-portrait-basic')
  await page.field('request-preferredDate', '2026-10-28')
  await page.field('request-preferredTime', '13:00')
  page.submit('request-packageId')
  const sent = await until(() => page.requests.find(item => item.method === 'POST' && item.path.endsWith('/request') && item.status), 'request saved')
  assert.equal(sent.status, 201)
  assert.equal(sent.body.conversationId, second.body.conversationId)
  assert.equal(page.errors.length, 0, page.errors.join('\n'))
})
