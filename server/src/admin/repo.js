// Settings and Admin accounts data access. Owner: Tuấn.
// getSettings(db) is used by scheduling (opening hours) and reminders (hours before).
import { toHHMM } from '../http/timeRange.js'

export async function getSettings(db) {
  const { rows } = await db.query(
    `SELECT opening_min, closing_min, weekend_opening_min, weekend_closing_min, reminder_hours_before
       FROM settings WHERE id = 1`,
  )
  const row = rows[0]
  if (!row) throw new Error('settings row is missing — run npm run seed')
  return {
    openingTime: toHHMM(row.opening_min),
    closingTime: toHHMM(row.closing_min),
    weekendOpeningTime: toHHMM(row.weekend_opening_min),
    weekendClosingTime: toHHMM(row.weekend_closing_min),
    reminderHoursBefore: row.reminder_hours_before,
    // Minutes from 00:00, for range checks.
    openingMin: row.opening_min,
    closingMin: row.closing_min,
    weekendOpeningMin: row.weekend_opening_min,
    weekendClosingMin: row.weekend_closing_min,
  }
}

// Writes the single settings row (minutes from 00:00). Caller validates the values.
export async function saveSettings(db, { openingMin, closingMin, weekendOpeningMin, weekendClosingMin, reminderHoursBefore }) {
  await db.query(
    `UPDATE settings
        SET opening_min = $1, closing_min = $2, weekend_opening_min = $3, weekend_closing_min = $4,
            reminder_hours_before = $5
      WHERE id = 1`,
    [openingMin, closingMin, weekendOpeningMin, weekendClosingMin, reminderHoursBefore],
  )
}

const toAccount = (row) => ({ id: row.id, name: row.name, email: row.email, role: row.role, active: row.active })

export async function listAdminAccounts(db) {
  const { rows } = await db.query(
    `SELECT id, name, email, role, active FROM users WHERE role = 'admin' ORDER BY created_at, id`,
  )
  return rows.map(toAccount)
}

// Which of the e-mail / name already belong to an account (both compared without case).
export async function findTaken(db, { email, name }) {
  const { rows } = await db.query(
    'SELECT lower(email) = lower($1) AS email_taken, lower(name) = lower($2) AS name_taken FROM users WHERE lower(email) = lower($1) OR lower(name) = lower($2)',
    [email, name],
  )
  return { email: rows.some((row) => row.email_taken), name: rows.some((row) => row.name_taken) }
}

// New Admin: id u-admin-<n> from admin_seq (starts at 2), role is always 'admin'.
export async function insertAdmin(db, { name, email, passwordHash }) {
  const { rows } = await db.query(
    `INSERT INTO users (id, email, password_hash, name, role)
     VALUES ('u-admin-' || nextval('admin_seq'), $1, $2, $3, 'admin')
     RETURNING id, name, email, role, active`,
    [email, passwordHash, name],
  )
  return toAccount(rows[0])
}
