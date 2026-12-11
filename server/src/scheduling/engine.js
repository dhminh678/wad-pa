// R1 shared resource engine. Opening hours are deliberately checked by Admin flows,
// not here: a deposit recheck must honor an earlier agreed booking (TN §2.3).
import { badRequest } from '../http/errors.js'
import { formatRange, overlaps, parseRange, toHHMM } from '../http/timeRange.js'

export async function resolveStaff(db, name, skill, field) {
  const { rows } = await db.query(
    'SELECT id, name, skills FROM users WHERE name=$1 AND role=$2 AND active=true', [name, 'staff'])
  const person = rows[0]
  if (!person || (skill && !person.skills.includes(skill))) {
    throw badRequest('Nhân sự không hợp lệ.', { [field]: 'Chọn nhân sự đang hoạt động, có đúng kỹ năng.' })
  }
  return person
}

export async function resolveRoom(db, room) {
  const { rows } = await db.query('SELECT name FROM rooms WHERE name=$1', [room])
  if (!rows.length) throw badRequest('Phòng không hợp lệ.', { room: 'Chọn phòng có trong hệ thống.' })
}

// Also used by the legacy clash-check body, whose time applies to every resource.
export async function checkResourceRanges(db, { date, people, room, roomRange, excludeBookingId = null }) {
  await resolveRoom(db, room)
  const { rows: busyPeople } = await db.query(
    `SELECT s.staff_id, s.start_min, s.end_min FROM staff_unavailability s
      WHERE s.day=$1 AND s.staff_id=ANY($2::text[]) ORDER BY s.start_min, s.id`,
    [date, people.map(item => item.person.id)])
  const { rows: bookings } = await db.query(
    `SELECT id, makeup_artist_id, makeup_start, makeup_end, photographer_id, shoot_start, shoot_end, room
       FROM bookings WHERE day=$1 AND status=ANY($2::text[])
        AND ($3::text IS NULL OR id<>$3) ORDER BY id`,
    [date, ['Đã đặt lịch', 'Hoàn thành'], excludeBookingId])
  const conflicts = []
  for (const { person, range, field } of people) {
    const busy = busyPeople.filter(item => item.staff_id === person.id)
      .map(item => ({ start: item.start_min, end: item.end_min }))
    for (const booking of bookings) {
      if (booking.makeup_artist_id === person.id && booking.makeup_start !== null) busy.push({ start: booking.makeup_start, end: booking.makeup_end })
      if (booking.photographer_id === person.id) busy.push({ start: booking.shoot_start, end: booking.shoot_end })
    }
    for (const taken of busy) {
      if (overlaps(range, taken)) conflicts.push({ field, end: taken.end,
        reason: `${person.name} bận ${formatRange(taken.start, taken.end)} nên không thể nhận ${field === 'makeup' ? 'make-up' : 'chụp ảnh'} lúc ${toHHMM(range.start)}.` })
    }
  }
  for (const booking of bookings) {
    const taken = { start: booking.shoot_start, end: booking.shoot_end }
    if (roomRange && booking.room === room && overlaps(roomRange, taken)) conflicts.push({ field: 'room', end: taken.end,
      reason: `${room} bận ${formatRange(taken.start, taken.end)} nên không khả dụng lúc ${toHHMM(roomRange.start)}.` })
  }
  return conflicts.length
    ? { ok: false, field: conflicts[0].field, reason: conflicts[0].reason, blockEnd: Math.max(...conflicts.map(item => item.end)), suggestions: [] }
    : { ok: true }
}

export async function checkSlot(db, { date, makeup, shoot, room, makeupArtist, photographer, excludeBookingId = null }) {
  const shootRange = parseRange(shoot)
  const makeupRange = makeup ? parseRange(makeup) : null
  if (!shootRange || (makeup && !makeupRange)) throw badRequest('Khung giờ không hợp lệ.', { shoot: 'Nhập khoảng giờ hợp lệ.' })
  const people = []
  if (makeupRange) people.push({ person: await resolveStaff(db, makeupArtist, 'makeup', 'makeupArtist'), range: makeupRange, field: 'makeup' })
  people.push({ person: await resolveStaff(db, photographer, 'photo', 'photographer'), range: shootRange, field: 'shoot' })
  return checkResourceRanges(db, { date, people, room, roomRange: shootRange, excludeBookingId })
}
