import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { client, resetDb, startApp } from '../../server/test/helpers.js'
import { openPage, sessionFor, until } from './helpers/pa4-dom.mjs'

let app, admin, customer, page, adminSession
before(async () => { app = await startApp() })
beforeEach(async () => {
  await page?.close()
  await resetDb()
  adminSession = await sessionFor(app, 'thao')
  admin = client(app, adminSession.token)
  customer = client(app, (await sessionFor(app, 'linh')).token)
})
after(async () => { await page?.close(); await app?.close() })

async function request(packageId, headcount) {
  const response = await customer.post('/api/conversations/conv-linh/request', {
    shootType: 'Chụp ảnh', packageId, preferredDate: '2026-10-28', preferredTime: '13:00', extras: [],
    ...(headcount === undefined ? {} : { headcount }),
  })
  assert.equal(response.status, 201, JSON.stringify(response.body))
}
async function openStudio() {
  page = await openPage(app, adminSession, '/studio')
  await until(() => page.document.getElementById('booking-package')?.options.length > 1, 'catalogue loaded')
  const linh = [...page.document.querySelectorAll('.conv')].find(item => item.textContent.includes('Nguyễn Thùy Linh'))
  assert.ok(linh)
  linh.querySelector('button').click()
  await until(() => page.document.querySelector('#chat-title')?.textContent.includes('Nguyễn Thùy Linh'), 'Linh opened')
}
async function agree(proposalId) {
  const response = await customer.post('/api/conversations/conv-linh/agree', { proposalId, decision: 'agree' })
  assert.equal(response.status, 200)
}
async function refresh() {
  const previous = page.requests.length
  const button = [...page.document.querySelectorAll('button')].find(item => item.textContent.trim() === 'Cập nhật hội thoại')
  assert.ok(button)
  button.click()
  await until(() => page.requests.slice(previous).some(item => item.path === '/api/conversations' && item.status === 200) && !button.disabled, 'conversation refreshed')
}
function createButton() {
  return [...page.document.querySelectorAll('button')].find(item => item.textContent.trim() === 'Tạo booking')
}
async function createBooking() {
  await until(() => createButton() && !createButton().disabled, 'create unlocked after agreement')
  page.submit('booking-package')
  const response = await until(() => page.requests.find(item => item.method === 'POST' && item.path === '/api/bookings' && item.status), 'booking created')
  assert.equal(response.status, 201, JSON.stringify(response.body))
  return response
}

test('R2 R3 changing a proposal package synchronizes the booking form through agreement and creation', async () => {
  await request('pkg-premium')
  await openStudio()
  assert.equal(page.document.getElementById('booking-package').value, 'pkg-premium')
  for (const [id, value] of Object.entries({
    'proposal-packageId': 'pkg-portrait-basic', 'proposal-date': '2026-10-28', 'proposal-makeup': '',
    'proposal-shoot': '13:00–14:00', 'proposal-photographer': 'Tuấn', 'proposal-room': 'Phòng B',
  })) await page.field(id, value)
  page.submit('proposal-packageId')
  const proposed = await until(() => page.requests.find(item => item.path.endsWith('/conv-linh/proposal') && item.status), 'new proposal saved')
  assert.equal(proposed.status, 200)
  await until(() => page.document.getElementById('proposal-shoot').value === '13:00–14:00' && createButton()?.disabled, 'pending proposal rendered')
  const conversation = (await admin.get('/api/conversations')).body.items.find(item => item.id === 'conv-linh')
  assert.equal(conversation.request.packageId, 'pkg-portrait-basic')
  assert.equal(page.document.getElementById('booking-package').value, 'pkg-portrait-basic', 'booking package follows the successful proposal')
  assert.equal(page.document.getElementById('proposal-packageId').value, 'pkg-portrait-basic')
  assert.equal(createButton().disabled, true)
  await agree(proposed.body.proposalId)
  await refresh()
  assert.equal(page.document.getElementById('booking-package').value, 'pkg-portrait-basic')
  const response = await createBooking()
  assert.equal(response.sent.packageId, 'pkg-portrait-basic')
  assert.equal(response.body.total, 690000)
  assert.equal(response.body.deposit, 207000)
  assert.equal(response.body.remaining, 483000)
  assert.equal(response.body.assignments.makeupArtist, null)
  assert.equal(page.errors.length, 0, page.errors.join('\n'))
})

test('R2 R3 refreshing a changed headcount synchronizes without a new proposal and keeps edits on unchanged refresh', async () => {
  await request('pkg-yearbook-class', 10)
  const proposed = await admin.post('/api/conversations/conv-linh/proposal', {
    date: '2026-10-28', shoot: '13:00–16:00', room: 'Phòng B', photographer: 'Tuấn', packageId: 'pkg-yearbook-class',
  })
  assert.equal(proposed.status, 200)
  await agree(proposed.body.proposalId)
  await openStudio()
  await until(() => page.document.getElementById('booking-headcount'), 'headcount shown')
  assert.equal(page.document.getElementById('booking-headcount').value, '10')
  await page.field('booking-headcount', '11')
  await refresh()
  assert.equal(page.document.getElementById('booking-headcount').value, '11', 'unchanged request must preserve a draft')
  await request('pkg-yearbook-class', 12)
  const conversation = (await admin.get('/api/conversations')).body.items.find(item => item.id === 'conv-linh')
  assert.equal(conversation.proposal.proposalId, proposed.body.proposalId)
  assert.equal(conversation.proposal.status, 'agreed')
  await refresh()
  assert.equal(page.document.getElementById('booking-headcount').value, '12', 'changed request must replace stale headcount')
  const response = await createBooking()
  assert.equal(response.sent.headcount, 12)
  assert.equal(response.body.headcount, 12)
  assert.equal(response.body.total, 4200000)
  assert.equal(response.body.deposit, 1260000)
  assert.equal(response.body.remaining, 2940000)
  assert.equal(page.errors.length, 0, page.errors.join('\n'))
})
