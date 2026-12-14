import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { client, resetDb, startApp } from '../../server/test/helpers.js'
import { openPage, sessionFor, until } from './helpers/pa4-dom.mjs'

let app, page, customer, session, oldProposals, latest, fixtureServer
before(async () => { app = await startApp() })
async function closePage() {
  await page?.close()
  page = null
  if (fixtureServer) {
    await new Promise(resolve => { fixtureServer.close(resolve); fixtureServer.closeAllConnections() })
    fixtureServer = null
  }
}
beforeEach(async () => {
  await closePage()
  await resetDb()
  session = await sessionFor(app, 'linh')
  customer = client(app, session.token)
  const admin = client(app, (await sessionFor(app, 'thao')).token)
  // Keep the seed proposal, then replace it twice using the real API. The two
  // old proposals share a shoot time but have different dates.
  for (const schedule of [
    { date: '2026-10-25', makeup: '13:00–14:00', shoot: '14:00–16:00' },
    { date: '2026-10-26', makeup: '15:00–16:00', shoot: '16:00–18:00' },
  ]) {
    const response = await admin.post('/api/conversations/conv-linh/proposal', {
      ...schedule, room: 'Phòng B', makeupArtist: 'Mai', photographer: 'Tuấn', packageId: 'pkg-premium',
    })
    assert.equal(response.status, 200, JSON.stringify(response.body))
  }
  const listed = await customer.get('/api/conversations')
  assert.equal(listed.status, 200)
  const conversation = listed.body.items.find(item => item.id === 'conv-linh')
  oldProposals = conversation.proposals.filter(item => item.status === 'superseded')
  latest = conversation.proposal
  assert.deepEqual(oldProposals.map(item => item.date), ['2026-10-24', '2026-10-25'])
  assert.equal(latest.status, 'pending')
})
after(async () => { await closePage(); await app?.close() })

function notices() {
  return [...page.document.querySelectorAll('.chat > p.gs-help')]
}
async function openConversation(targetApp = app) {
  page = await openPage(targetApp, session)
  await until(() => page.document.querySelector('#proposal-preview-title'), 'proposal loaded')
}

test('R2 superseded notices show each old shoot date and time instead of internal proposal IDs', async () => {
  await openConversation()
  const items = notices()
  assert.equal(items.length, 2)
  for (const [index, date] of ['24/10/2026', '25/10/2026'].entries()) {
    assert.ok(items[index].textContent.includes(date), items[index].textContent)
    assert.ok(items[index].textContent.includes('14:00–16:00'))
    assert.ok(items[index].textContent.includes('đã được thay bằng đề xuất mới'))
    assert.equal(items[index].querySelector('button'), null)
  }
  const text = items.map(item => item.textContent).join('\n')
  for (const proposal of oldProposals) assert.ok(!text.includes(proposal.proposalId), text)
  assert.ok(!text.includes('proposal-linh'))
  assert.ok(!text.includes('26/10/2026'), 'must not use the active proposal date')
  assert.ok(!text.includes('16:00–18:00'), 'must not use the active proposal shoot')
  assert.doesNotMatch(text, /undefined|Invalid Date/)
  assert.deepEqual(page.errors, [])
})

test('R2 old proposals still refuse replies while the latest pending proposal can be agreed from the UI', async () => {
  for (const proposal of oldProposals) {
    const rejected = await customer.post('/api/conversations/conv-linh/agree', { proposalId: proposal.proposalId, decision: 'agree' })
    assert.equal(rejected.status, 409)
  }
  await openConversation()
  const agree = [...page.document.querySelectorAll('button')].find(item => item.textContent === 'Đồng ý khung giờ này')
  assert.ok(agree)
  assert.equal(agree.disabled, false)
  agree.click()
  const response = await until(() => page.requests.find(item => item.method === 'POST' && item.path.endsWith('/agree') && item.status), 'agreement saved')
  assert.equal(response.status, 200, JSON.stringify(response.body))
  assert.equal(response.sent.proposalId, latest.proposalId, 'keep the ID in API requests')
  assert.equal(response.body.proposalStatus, 'agreed')
  await until(() => [...page.document.querySelectorAll('button')].find(item => item.textContent === 'Đồng ý khung giờ này')?.disabled, 'agreed proposal is no longer actionable')
  assert.equal(notices().length, 2, 'keep the history after agreement')
  assert.deepEqual(page.errors, [])
})

test('R2 superseded notices handle missing date or shoot in an isolated read-only response fixture', async () => {
  // The main flows above never mock an API. This fixture only removes optional
  // display data from GET responses; do not corrupt the real schema/seed.
  const fixture = [
    { proposalId: 'fixture-time', status: 'superseded', shoot: '14:00–16:00' },
    { proposalId: 'fixture-date', status: 'superseded', date: '2026-10-24' },
    { proposalId: 'fixture-absent', status: 'superseded' },
    { proposalId: 'fixture-null', status: 'superseded', date: null, shoot: null },
    { proposalId: 'fixture-empty', status: 'superseded', date: '', shoot: '' },
  ]
  fixtureServer = createServer(async (request, response) => {
    try {
      assert.equal(request.method, 'GET', 'fixture must not handle writes')
      const upstream = await fetch(app.baseUrl + request.url, {
        headers: request.headers.authorization ? { Authorization: request.headers.authorization } : {},
      })
      const body = await upstream.json()
      if (request.url === '/api/conversations' && upstream.ok) {
        body.items = body.items.map(item => item.id === 'conv-linh' ? { ...item, proposals: [...fixture, item.proposal] } : item)
      }
      response.writeHead(upstream.status, { 'Content-Type': 'application/json', Connection: 'close' })
      response.end(JSON.stringify(body))
    } catch (error) {
      response.writeHead(500, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: { message: error.message } }))
    }
  })
  await new Promise(resolve => fixtureServer.listen(0, '127.0.0.1', resolve))
  await openConversation({ baseUrl: `http://127.0.0.1:${fixtureServer.address().port}` })
  const read = page.requests.find(item => item.path === '/api/conversations' && item.status)
  assert.equal(read.status, 200)
  const text = notices().map(item => item.textContent)
  assert.equal(text.length, fixture.length)
  assert.equal(text[0], 'Đề xuất chụp 14:00–16:00 đã được thay bằng đề xuất mới.')
  assert.ok(text[1].includes('24/10/2026'), text[1])
  assert.ok(!text[1].includes('14:00–16:00'))
  assert.deepEqual(text.slice(2), Array(3).fill('Đề xuất trước đã được thay bằng đề xuất mới.'))
  assert.doesNotMatch(text.join('\n'), /fixture-|undefined|null|Invalid Date|2026-10-26|16:00–18:00/)
  assert.deepEqual(page.errors, [])
})
