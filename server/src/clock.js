// Two clocks (TN §1.4) — do not mix them up.
//  realNow(): the real time. Payment deadlines (they must match the gateway's clock) and created_at.
//  appNow():  APP_NOW when set, otherwise the real time. ONLY for "is this reminder due?" (R9).
import { config } from './config.js'

export const STUDIO_OFFSET = '+07:00'

export function realNow() {
  return new Date()
}

export function appNow() {
  return config.appNow ? new Date(config.appNow.getTime()) : new Date()
}

// The absolute instant of a studio date + "HH:MM" (studio time zone is fixed at +07:00).
export function studioInstant(date, hhmm) {
  const instant = new Date(`${date}T${hhmm}:00${STUDIO_OFFSET}`)
  if (Number.isNaN(instant.getTime())) throw new TypeError(`Invalid studio time: ${date} ${hhmm}`)
  return instant
}

// Day of week of a studio date: 0 = Sunday … 6 = Saturday.
export function studioWeekday(date) {
  return new Date(`${date}T12:00:00${STUDIO_OFFSET}`).getUTCDay()
}

export function isWeekend(date) {
  const day = studioWeekday(date)
  return day === 0 || day === 6
}
