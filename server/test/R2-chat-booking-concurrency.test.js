import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import pg from 'pg'
import { client, login, resetDb, sql, startApp } from './helpers.js'

let app
before(async () => { app = await startApp() })
after(async () => { await app?.close() })

test('R2 chat and booking creation on one agreed conversation both commit without deadlock', { timeout: 15000 }, async () => {
  await resetDb()
  const admin = client(app, await login(app, 'thao'))
  const customer = client(app, await login(app, 'linh'))
  const agreement = await customer.post('/api/conversations/conv-linh/agree', { proposalId: 'proposal-linh', decision: 'agree' })
  assert.equal(agreement.status, 200)

  const conversationLocked = Promise.withResolvers()
  const customerLocked = Promise.withResolvers()
  const originalQuery = pg.Client.prototype.query
  let heldConversation = false
  // Pause only after PostgreSQL grants the real row locks. Do not mock query
  // results: the booking INSERT must check its real users foreign key.
  pg.Client.prototype.query = function (text, ...args) {
    const result = originalQuery.call(this, text, ...args)
    if (!result?.then) return result
    return result.then(async rows => {
      if (!heldConversation && text === 'SELECT * FROM conversations WHERE id=$1 FOR UPDATE' && args[0]?.[0] === 'conv-linh') {
        heldConversation = true
        conversationLocked.resolve()
        await customerLocked.promise
      }
      if (/^SELECT id FROM users WHERE id=\$1 FOR (NO KEY )?UPDATE$/.test(text) && args[0]?.[0] === 'u-linh') {
        customerLocked.resolve()
      }
      return rows
    })
  }

  let creating, chatting
  try {
    creating = admin.post('/api/bookings', {
      conversationId: 'conv-linh', customerId: 'u-linh', packageId: 'pkg-premium',
      agreedMakeup: '13:00–14:00', agreedShoot: '14:00–16:00', room: 'Phòng B',
    })
    await conversationLocked.promise
    chatting = customer.post('/api/conversations/conv-linh/messages', { text: 'Em hỏi thêm về lịch đã thống nhất.' })
    const [booking, message] = await Promise.all([creating, chatting])
    assert.equal(booking.status, 201, JSON.stringify(booking.body))
    assert.equal(message.status, 200, JSON.stringify(message.body))
    assert.equal(message.body.conversationId, 'conv-linh')
    assert.deepEqual(await sql(app, 'SELECT id FROM bookings WHERE conversation_id=$1', ['conv-linh']), [{ id: booking.body.id }])
    assert.deepEqual(await sql(app, 'SELECT body FROM messages WHERE id=$1', [message.body.id]), [{ body: 'Em hỏi thêm về lịch đã thống nhất.' }])
  } finally {
    customerLocked.resolve()
    pg.Client.prototype.query = originalQuery
    await Promise.allSettled([creating, chatting].filter(Boolean))
  }
})
