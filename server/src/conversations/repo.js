import { formatRange } from '../http/timeRange.js'
import { forbidden, notFound } from '../http/errors.js'

export async function getById(db, id, { forUpdate = false } = {}) {
  const { rows } = await db.query(forUpdate ? 'SELECT * FROM conversations WHERE id=$1 FOR UPDATE' : 'SELECT * FROM conversations WHERE id=$1', [id])
  return rows[0] || null
}
export async function accessible(db, id, viewer, options) {
  const row = await getById(db, id, options)
  if (!row) throw notFound('Không tìm thấy hội thoại.')
  if (viewer.role === 'customer' && row.customer_id !== viewer.id) throw forbidden()
  return row
}
export async function hasBooking(db, id) {
  const { rows } = await db.query('SELECT id FROM bookings WHERE conversation_id=$1', [id])
  return rows[0]?.id || null
}
export async function latestProposal(db, id) {
  const { rows } = await db.query('SELECT * FROM proposals WHERE conversation_id=$1 ORDER BY created_at DESC, id DESC LIMIT 1', [id])
  return rows[0] || null
}
export function proposalView(row) {
  if (!row) return null
  return { proposalId: row.id, status: row.status, date: row.day, makeup: formatRange(row.makeup_start, row.makeup_end),
    shoot: formatRange(row.shoot_start, row.shoot_end), room: row.room, makeupArtist: row.makeup_artist, photographer: row.photographer }
}
export async function toView(db, row) {
  const { rows: [user] } = await db.query('SELECT name FROM users WHERE id=$1', [row.customer_id])
  const { rows: messages } = await db.query('SELECT id, body AS text, sender FROM messages WHERE conversation_id=$1 ORDER BY created_at, id', [row.id])
  const { rows: proposals } = await db.query('SELECT * FROM proposals WHERE conversation_id=$1 ORDER BY created_at, id', [row.id])
  const bookingId = await hasBooking(db, row.id)
  const proposal = proposals.at(-1)
  const reason = bookingId ? `Hội thoại đã có booking ${bookingId}.`
    : row.status === 'Hoàn thành' ? 'Hội thoại đã hoàn thành.'
      : row.block_reason || (proposal?.status === 'agreed' && row.status === 'Đã chốt lịch' ? '' : 'Khách chưa đồng ý đề xuất mới nhất.')
  return { id: row.id, customerId: row.customer_id, customerName: user?.name ?? '', status: row.status, date: row.day,
    request: row.request, messages, proposal: proposalView(proposal), proposals: proposals.map(proposalView), bookingId,
    canCreateBooking: !reason, createBookingBlockedReason: reason }
}
export async function list(db, viewer, status = null) {
  const { rows } = await db.query(
    `SELECT c.* FROM conversations c WHERE ($1::text IS NULL OR c.customer_id=$1)
      AND ($2::text IS NULL OR c.status=$2)
      ORDER BY COALESCE((SELECT max(m.created_at) FROM messages m WHERE m.conversation_id=c.id),c.updated_at) DESC, c.id`,
    [viewer.role === 'customer' ? viewer.id : null, status])
  const items = []
  for (const row of rows) items.push(await toView(db, row))
  return items
}
export async function addMessage(db, conversationId, text, sender) {
  const { rows: [message] } = await db.query(
    `INSERT INTO messages (id,conversation_id,body,sender,created_at)
     VALUES ('msg-' || nextval('msg_seq'),$1,$2,$3,clock_timestamp()) RETURNING id, conversation_id AS "conversationId", body AS text, sender`,
    [conversationId, text, sender])
  await db.query('UPDATE conversations SET updated_at=clock_timestamp() WHERE id=$1', [conversationId])
  return message
}
export async function newConversation(db, customerId) {
  const { rows: [row] } = await db.query(
    `INSERT INTO conversations (id,customer_id,status,updated_at)
     VALUES ('conv-' || nextval('conv_seq'),$1,'Chưa trả lời',clock_timestamp()) RETURNING *`, [customerId])
  return row
}
export async function resolveForWrite(db, id, viewer, isRequest = false) {
  if (viewer.role !== 'customer') return accessible(db, id, viewer, { forUpdate: true })
  // Serialize routing for this customer while allowing the KEY SHARE lock used
  // by a concurrent booking INSERT's users FK. FOR UPDATE deadlocks with that
  // INSERT when it already owns the conversation row.
  await db.query('SELECT id FROM users WHERE id=$1 FOR NO KEY UPDATE', [viewer.id])
  if (id !== 'current') {
    const row = await accessible(db, id, viewer, { forUpdate: true })
    return row.status === 'Hoàn thành' || (isRequest && await hasBooking(db, row.id)) ? newConversation(db, viewer.id) : row
  }
  const { rows } = await db.query(
    `SELECT c.* FROM conversations c WHERE c.customer_id=$1 AND c.status<>'Hoàn thành'
       AND NOT EXISTS (SELECT 1 FROM bookings b WHERE b.conversation_id=c.id)
      ORDER BY COALESCE((SELECT max(m.created_at) FROM messages m WHERE m.conversation_id=c.id),c.updated_at) DESC, c.id
      LIMIT 1 FOR UPDATE OF c`, [viewer.id])
  if (rows[0]) return rows[0]
  if (!isRequest) {
    const { rows: booked } = await db.query(
      `SELECT c.* FROM conversations c WHERE c.customer_id=$1 AND c.status<>'Hoàn thành'
       ORDER BY COALESCE((SELECT max(m.created_at) FROM messages m WHERE m.conversation_id=c.id),c.updated_at) DESC, c.id
       LIMIT 1 FOR UPDATE OF c`, [viewer.id])
    if (booked[0]) return booked[0]
  }
  return newConversation(db, viewer.id)
}
export async function supersede(db, conversationId) {
  await db.query("UPDATE proposals SET status='superseded' WHERE conversation_id=$1 AND status=ANY($2::text[])", [conversationId, ['pending', 'agreed']])
}
