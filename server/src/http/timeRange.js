// Dates "YYYY-MM-DD", times "HH:MM", ranges "HH:MM–HH:MM" (en dash), half-open [start, end).
// Stored in the database as minutes from 00:00 (smallint).
export const EN_DASH = '–'
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/
const RANGE = /^([01]\d|2[0-3]):([0-5]\d)–([01]\d|2[0-3]):([0-5]\d)$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

export function isValidDate(value) {
  if (typeof value !== 'string' || !DATE.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function isValidTime(value) {
  return typeof value === 'string' && TIME.test(value)
}

export function toMinutes(hhmm) {
  const match = TIME.exec(hhmm)
  if (!match) throw new TypeError(`Invalid time: ${hhmm}`)
  return Number(match[1]) * 60 + Number(match[2])
}

export function toHHMM(minutes) {
  const hours = Math.floor(minutes / 60)
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

// "13:00–14:00" → { start: 780, end: 840 } or null when invalid / end ≤ start.
export function parseRange(value) {
  if (typeof value !== 'string') return null
  const match = RANGE.exec(value)
  if (!match) return null
  const start = Number(match[1]) * 60 + Number(match[2])
  const end = Number(match[3]) * 60 + Number(match[4])
  return end > start ? { start, end } : null
}

export function formatRange(start, end) {
  if (start === null || start === undefined || end === null || end === undefined) return ''
  return `${toHHMM(start)}${EN_DASH}${toHHMM(end)}`
}

// Half-open overlap: touching ranges (…–14:00 and 14:00–…) do not overlap.
export function overlaps(a, b) {
  return a.start < b.end && b.start < a.end
}
