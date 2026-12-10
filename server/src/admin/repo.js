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
