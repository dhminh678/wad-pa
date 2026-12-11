import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireRole } from '../auth/middleware.js'
import { validate } from '../http/validate.js'
import { badRequest } from '../http/errors.js'
import { isValidTime, parseRange, toMinutes } from '../http/timeRange.js'
import { date, empty, id, name, range } from './validation.js'
import { checkSlot, checkResourceRanges, resolveStaff } from './engine.js'
import { checkOpeningHours } from './hours.js'
import { suggestSlots } from './suggest.js'

export const router = Router()
const body = z.strictObject({ date, room: name, time: z.string().optional(), staff: z.array(name).min(1).max(10).optional(),
  makeup: range.nullable().optional(), shoot: range.optional(), makeupArtist: name.nullable().optional(), photographer: name.optional(), packageId: id.optional(),
}).superRefine((value, ctx) => {
  const issue = (field, message) => ctx.addIssue({ code: 'custom', path: [field], message })
  if (value.time !== undefined) {
    if (!isValidTime(value.time) && !parseRange(value.time)) issue('time', 'Nhập HH:MM hoặc HH:MM–HH:MM.')
    if (!value.staff?.length) issue('staff', 'Chọn ít nhất một nhân sự.')
    if (value.staff && new Set(value.staff).size !== value.staff.length) issue('staff', 'Không chọn nhân sự trùng.')
    if (value.shoot || value.makeup || value.photographer || value.makeupArtist) issue('time', 'Không trộn hai dạng kiểm lịch.')
  } else {
    if (!value.shoot) issue('shoot', 'Nhập giờ chụp.')
    if (!value.photographer) issue('photographer', 'Chọn thợ chụp.')
    if (value.makeup && !value.makeupArtist) issue('makeupArtist', 'Chọn thợ makeup.')
    if (value.staff) issue('staff', 'Dùng tên nhân sự theo từng công việc.')
  }
})
router.post('/', requireRole('admin'), validate({ body, query: empty }), async (req, res) => {
  const input = req.valid.body
  let shootMinutes = 120
  if (input.packageId) {
    const { rows } = await pool.query('SELECT shoot_minutes FROM packages WHERE id=$1', [input.packageId])
    if (!rows[0]) throw badRequest('Gói không tồn tại.', { packageId: 'Chọn gói có trong hệ thống.' })
    shootMinutes = rows[0].shoot_minutes
  }
  let result, hours, makeupArtist = input.makeupArtist, photographer = input.photographer, firstRange
  if (input.time !== undefined) {
    firstRange = parseRange(input.time) || { start: toMinutes(input.time), end: toMinutes(input.time) + 1 }
    const people = []
    for (const staffName of input.staff) {
      const person = await resolveStaff(pool, staffName, null, 'staff')
      people.push({ person, range: firstRange, field: person.skills.includes('makeup') ? 'makeup' : 'shoot' })
    }
    result = await checkResourceRanges(pool, { date: input.date, people, room: input.room, roomRange: firstRange })
    hours = await checkOpeningHours(pool, input.date, [firstRange])
    const makeupPeople = people.filter(item => item.person.skills.includes('makeup'))
    const photoPeople = people.filter(item => item.person.skills.includes('photo') && !item.person.skills.includes('makeup'))
    if (makeupPeople.length <= 1 && photoPeople.length === 1 && makeupPeople.length + photoPeople.length === people.length) {
      makeupArtist = makeupPeople[0]?.person.name || null; photographer = photoPeople[0].person.name
    }
  } else {
    result = await checkSlot(pool, input)
    hours = await checkOpeningHours(pool, input.date, [input.makeup, input.shoot])
    firstRange = parseRange(input.makeup || input.shoot)
  }
  const hasClash = !result.ok || !hours.ok
  res.json({ hasClash, reason: !result.ok ? result.reason : !hours.ok ? hours.reason : 'Nhân sự và phòng đều trống trong khung giờ này.',
    suggestions: hasClash ? await suggestSlots(pool, { date: input.date, room: input.room, makeupArtist, photographer, shootMinutes,
      blockEnd: result.blockEnd ?? firstRange.start }) : [] })
})
