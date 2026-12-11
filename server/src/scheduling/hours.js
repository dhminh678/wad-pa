import { getSettings } from '../admin/repo.js'
import { isWeekend } from '../clock.js'
import { parseRange, toHHMM } from '../http/timeRange.js'

export async function openingHours(db, date) {
  const settings = await getSettings(db)
  return isWeekend(date)
    ? { start: settings.weekendOpeningMin, end: settings.weekendClosingMin, label: 'Cuối tuần' }
    : { start: settings.openingMin, end: settings.closingMin, label: 'Ngày thường' }
}

export async function checkOpeningHours(db, date, ranges) {
  const hours = await openingHours(db, date)
  const outside = ranges.filter(Boolean).some(value => {
    const range = typeof value === 'string' ? parseRange(value) : value
    return !range || range.start < hours.start || range.end > hours.end
  })
  return outside
    ? { ok: false, reason: `${hours.label} studio mở ${toHHMM(hours.start)}–${toHHMM(hours.end)}.` }
    : { ok: true }
}
