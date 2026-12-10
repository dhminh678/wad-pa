// payments.repo (TN §2.4, §2.6, §5.2). Owner: Phúc.
import { realNow } from '../clock.js'
import { buildPaymentUrl } from './vnpay.js'

const STUDIO_OFFSET_MS = 7 * 3600_000

export function toStudioIso(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  const vn = new Date(date.getTime() + STUDIO_OFFSET_MS)
  const pad = (n) => String(n).padStart(2, '0')
  return `${vn.getUTCFullYear()}-${pad(vn.getUTCMonth() + 1)}-${pad(vn.getUTCDate())}T${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())}:${pad(vn.getUTCSeconds())}+07:00`
}

export function toStudioHHMM(value) {
  const date = value instanceof Date ? value : new Date(value)
  const vn = new Date(date.getTime() + STUDIO_OFFSET_MS)
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())}`
}

export async function expireStalePending(db, bookingId, now = realNow()) {
  await db.query(
    `UPDATE payments
        SET status = 'Thất bại'
      WHERE booking_id = $1
        AND status = 'Chờ thanh toán'
        AND expires_at <= $2`,
    [bookingId, now],
  )
}

export async function getById(db, id, { forUpdate = false } = {}) {
  const { rows } = await db.query(
    forUpdate ? 'SELECT * FROM payments WHERE id = $1 FOR UPDATE' : 'SELECT * FROM payments WHERE id = $1',
    [id],
  )
  return rows[0] || null
}

export async function findPending(db, bookingId, kind = null, now = realNow()) {
  const { rows } = await db.query(
    kind
      ? `SELECT * FROM payments
          WHERE booking_id = $1 AND kind = $2 AND status = 'Chờ thanh toán' AND expires_at > $3
          ORDER BY created_at DESC LIMIT 1`
      : `SELECT * FROM payments
          WHERE booking_id = $1 AND status = 'Chờ thanh toán' AND expires_at > $2
          ORDER BY expires_at ASC LIMIT 1`,
    kind ? [bookingId, kind, now] : [bookingId, now],
  )
  return rows[0] || null
}

export async function createPayment(db, { id, bookingId, kind, amount, createdAt, expiresAt }) {
  const { rows } = await db.query(
    `INSERT INTO payments (id, booking_id, kind, amount, status, expires_at, created_at)
     VALUES ($1, $2, $3, $4, 'Chờ thanh toán', $5, $6)
     RETURNING *`,
    [id, bookingId, kind, amount, expiresAt, createdAt],
  )
  return rows[0]
}

export async function markCompleted(db, id, { receivedAt, rawResult }) {
  const { rows } = await db.query(
    `UPDATE payments
        SET status = 'Đã thanh toán',
            received_at = $2,
            raw_result = $3
      WHERE id = $1
      RETURNING *`,
    [id, receivedAt, rawResult ? JSON.stringify(rawResult) : null],
  )
  return rows[0] || null
}

export async function markFailed(db, id, { receivedLate = false, receivedAt = null, rawResult = null } = {}) {
  const { rows } = await db.query(
    `UPDATE payments
        SET status = 'Thất bại',
            received_late = $2,
            received_at = $3,
            raw_result = $4
      WHERE id = $1
      RETURNING *`,
    [id, receivedLate, receivedAt, rawResult ? JSON.stringify(rawResult) : null],
  )
  return rows[0] || null
}

export async function listForBooking(db, bookingId, { viewer } = {}) {
  await expireStalePending(db, bookingId)
  const { rows } = await db.query(
    `SELECT id, kind, amount, status, expires_at, received_late, received_at
       FROM payments
      WHERE booking_id = $1
      ORDER BY created_at ASC, id ASC`,
    [bookingId],
  )
  const isAdmin = viewer?.role === 'admin'
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    amount: row.amount,
    status: row.status,
    expiresAt: toStudioIso(row.expires_at),
    ...(isAdmin ? { receivedLate: row.received_late, receivedAt: toStudioIso(row.received_at) } : {}),
  }))
}

export async function getPendingForBooking(db, bookingId, now = realNow()) {
  await expireStalePending(db, bookingId, now)
  const pending = await findPending(db, bookingId, null, now)
  if (!pending) return null
  return {
    paymentId: pending.id,
    kind: pending.kind,
    amount: pending.amount,
    expiresAt: toStudioIso(pending.expires_at),
    gatewayUrl: buildPaymentUrl({
      paymentId: pending.id,
      bookingId: pending.booking_id,
      kind: pending.kind,
      amount: pending.amount,
      createdAt: pending.created_at,
      expiresAt: pending.expires_at,
    }),
  }
}

export async function listLateForBooking(db, bookingId) {
  const { rows } = await db.query(
    `SELECT id, kind, amount, received_at
       FROM payments
      WHERE booking_id = $1 AND received_late = true
      ORDER BY received_at ASC, id ASC`,
    [bookingId],
  )
  return rows.map((row) => ({
    paymentId: row.id,
    kind: row.kind,
    amount: row.amount,
    receivedAt: toStudioIso(row.received_at),
  }))
}
