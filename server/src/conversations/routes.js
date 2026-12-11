import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireRole } from '../auth/middleware.js'
import { checkIds } from '../http/ids.js'
import { validate } from '../http/validate.js'
import { badRequest } from '../http/errors.js'
import { date, empty, id, name, range, time } from '../scheduling/validation.js'
import { accessible, list } from './repo.js'
import { propose, respond, sendMessage, sendRequest } from './service.js'
export const router = Router()
const statuses = ['Chưa trả lời', 'Đang tư vấn', 'Đã chốt lịch', 'Hoàn thành']
const messageBody = z.strictObject({ text: z.string().trim().min(1).max(2000) })
const requestBody = z.strictObject({ shootType: name, preferredDate: date, preferredTime: time,
  extras: z.array(z.enum(['Makeup', 'Thuê trang phục'])).max(2).default([]).refine(values => new Set(values).size === values.length, 'Extras không được trùng.'),
  packageId: id.optional(), headcount: z.number().int().min(1).max(60).optional() })
const proposalBody = z.strictObject({ date: date.optional(), makeup: range.nullable().optional(), shoot: range, room: name,
  makeupArtist: name.nullable().optional(), photographer: name.optional(), packageId: id.optional() })
const agreeBody = z.strictObject({ proposalId: id, decision: z.enum(['agree', 'decline']) })
async function loadForAccess(req, res, next) {
  if (req.params.id === 'current') {
    if (req.user.role !== 'customer' || !['messages', 'request'].includes(req.path.split('/').at(-1))) throw badRequest('Bí danh current chỉ dùng cho khách gửi tin/yêu cầu.', { id: 'Chọn hội thoại cụ thể.' })
  } else await accessible(pool, req.params.id, req.user)
  next()
}
router.get('/', requireRole('customer', 'admin'), validate({ query: z.strictObject({ status: z.enum(statuses).optional() }) }), async (req, res) => {
  res.json({ items: await list(pool, req.user, req.valid.query.status) })
})
for (const [path, roles, schema, operation, status] of [
  ['messages', ['customer', 'admin'], messageBody, sendMessage, 200],
  ['request', ['customer'], requestBody, sendRequest, 201],
  ['proposal', ['admin'], proposalBody, propose, 200],
  ['agree', ['customer'], agreeBody, respond, 200],
]) {
  router.post(`/:id/${path}`, requireRole(...roles), checkIds('id'), loadForAccess, validate({ body: schema, query: empty }), async (req, res) => {
    res.status(status).json(await operation(req.params.id, req.user, req.valid.body))
  })
}
