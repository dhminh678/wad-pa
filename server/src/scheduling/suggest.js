import { checkSlot } from './engine.js'
import { checkOpeningHours, openingHours } from './hours.js'
import { formatRange } from '../http/timeRange.js'

export async function suggestSlots(db, { date, room, makeupArtist = null, photographer, shootMinutes = 120, blockEnd = 0, excludeBookingId = null }) {
  if (!photographer) return []
  const hours = await openingHours(db, date)
  const start = Math.ceil(Math.max(hours.start, blockEnd + 60) / 60) * 60
  const suggestions = []
  for (let minute = start; minute + (makeupArtist ? 60 : 0) + shootMinutes <= hours.end && suggestions.length < 3; minute += 60) {
    const shootStart = minute + (makeupArtist ? 60 : 0)
    const slot = { date, room, makeupArtist, photographer, excludeBookingId,
      makeup: makeupArtist ? formatRange(minute, shootStart) : '', shoot: formatRange(shootStart, shootStart + shootMinutes) }
    if ((await checkOpeningHours(db, date, [slot.makeup, slot.shoot])).ok && (await checkSlot(db, slot)).ok) {
      suggestions.push({ makeup: slot.makeup, makeupArtist, shoot: slot.shoot, photographer, room })
    }
  }
  return suggestions
}
