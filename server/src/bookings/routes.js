import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireRole } from '../auth/middleware.js'
import { checkIds } from '../http/ids.js'
import { validate } from '../http/validate.js'
import { date, empty, id, name, range } from '../scheduling/validation.js'
import { accessible, changeBooking, createBooking, listBookings } from './service.js'
import { toView } from './view.js'
import { conflict } from '../http/errors.js'
export const router = Router()
const createBody = z.strictObject({ conversationId: id, customerId: id, packageId: id,
  agreedMakeup: range.nullable().optional(), agreedShoot: range, room: name,
  headcount: z.number().int().min(1).max(60).optional(), makeupArtist: name.nullable().optional(), photographer: name.optional(), editor: name.optional() })
router.post('/', requireRole('admin'), validate({ body: createBody, query: empty }), async (req, res) => {
  res.status(201).json(await createBooking(req.user, req.valid.body))
})
router.get('/', requireRole('customer', 'admin'), validate({ query: z.strictObject({
  status: z.enum(['Chờ cọc 30%', 'Đã đặt lịch', 'Hoàn thành', 'Đã hủy']).optional(), sort: z.enum(['date', '-date']).optional(),
}) }), async (req, res) => { res.json({ items: await listBookings(req.user, req.valid.query) }) })
async function loadForAccess(req, res, next) {
  req.booking = await accessible(pool, req.params.id, req.user)
  next()
}
router.get('/:id', requireRole('customer', 'admin'), checkIds('id'), loadForAccess, validate({ query: empty }), async (req, res) => {
  res.json(await toView(pool, req.booking, req.user))
})

const changeBody = z.strictObject({ date: date.optional(), makeup: range.nullable().optional(), shoot: range.optional(), room: name.optional(),
  finalFileLink: z.string().trim().min(1).max(2000).url().refine(value => /^https?:\/\//.test(value), 'Link phải dùng http hoặc https.').optional(),
  cancel: z.literal(true).optional(),
}).superRefine((value, ctx) => {
  if (!Object.keys(value).length) ctx.addIssue({ code: 'custom', path: ['body'], message: 'Gửi ít nhất một trường.' })
  if (value.cancel && Object.keys(value).length !== 1) ctx.addIssue({ code: 'custom', path: ['cancel'], message: 'Hủy phải là trường duy nhất.' })
})
router.patch('/:id', requireRole('admin'), checkIds('id'), loadForAccess, (req, res, next) => {
  if (req.body && (Object.hasOwn(req.body, 'status') || Object.hasOwn(req.body, 'paymentStatus'))) throw conflict('Không được đặt trạng thái trực tiếp.')
  next()
}, validate({ body: changeBody, query: empty }), async (req, res) => {
  res.json(await changeBooking(req.params.id, req.user, req.valid.body))
})
