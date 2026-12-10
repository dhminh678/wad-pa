// reminders.repo (TN §2.8, §5.2). Owner: Phúc.
const STUDIO_OFFSET_MS = 7 * 3600_000

function toStudioIso(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  const vn = new Date(date.getTime() + STUDIO_OFFSET_MS)
  const pad = (n) => String(n).padStart(2, '0')
  return `${vn.getUTCFullYear()}-${pad(vn.getUTCMonth() + 1)}-${pad(vn.getUTCDate())}T${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())}:${pad(vn.getUTCSeconds())}+07:00`
}

export async function countAllForBooking(db, bookingId) {
  const { rows } = await db.query(
    'SELECT count(*)::int AS total FROM reminders WHERE booking_id = $1',
    [bookingId],
  )
  return rows[0]?.total ?? 0
}

export async function insertReminder(db, { id, bookingId, title, body, scheduledAt, recipient }) {
  const { rows } = await db.query(
    `INSERT INTO reminders (id, booking_id, title, body, scheduled_at, recipient, email_status, superseded)
     VALUES ($1, $2, $3, $4, $5, $6, 'Chờ gửi', false)
     RETURNING *`,
    [id, bookingId, title, body, scheduledAt, recipient],
  )
  return rows[0]
}

export async function supersedePendingForBooking(db, bookingId) {
  await db.query(
    `UPDATE reminders
        SET superseded = true
      WHERE booking_id = $1
        AND email_status = 'Chờ gửi'
        AND superseded = false`,
    [bookingId],
  )
}

export async function listActiveForBooking(db, bookingId) {
  const { rows } = await db.query(
    `SELECT id, title, body, scheduled_at, recipient, email_status
       FROM reminders
      WHERE booking_id = $1 AND superseded = false
      ORDER BY scheduled_at ASC, id ASC`,
    [bookingId],
  )
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    scheduledAt: toStudioIso(row.scheduled_at),
    channel: 'Email',
    recipient: row.recipient,
    emailStatus: row.email_status,
  }))
}
