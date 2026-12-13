// /api/bookings/:id/deposit/payment, /payments/remaining, /payments/confirm (docs/api/07-payments.md). Owner: Phúc.
// Mounted at /api/bookings behind requireAuth; add requireRole('customer') per route.
import { Router } from 'express'
import { z } from 'zod'
import { requireRole } from '../auth/middleware.js'
import { checkIds } from '../http/ids.js'
import { validate } from '../http/validate.js'
import { confirmPayment, startDepositPayment, startRemainingPayment } from './service.js'

export const router = Router()

const emptyBody = z.strictObject({})
const remainingBody = z.strictObject({
  selectedPhotoIds: z.array(z.string(), { error: 'Danh sách ảnh chọn không hợp lệ.' }).optional(),
})
const confirmBody = z.strictObject({
  params: z.record(
    z.string(),
    z.union([z.string(), z.number()]),
    { error: 'Thiếu tham số trả về từ cổng thanh toán.' },
  ),
})

function clientIp(req) {
  const raw = req.ip || ''
  if (raw.startsWith('::ffff:')) return raw.slice(7)
  if (raw === '::1') return '127.0.0.1'
  return raw || '127.0.0.1'
}

router.post(
  '/:id/deposit/payment',
  requireRole('customer'),
  checkIds('id'),
  validate({ body: emptyBody }),
  async (req, res) => {
    const result = await startDepositPayment(req.params.id, req.user, { ipAddr: clientIp(req) })
    res.json(result)
  },
)

router.post(
  '/:id/payments/remaining',
  requireRole('customer'),
  checkIds('id'),
  validate({ body: remainingBody }),
  async (req, res) => {
    const result = await startRemainingPayment(req.params.id, req.user, {
      selectedPhotoIds: req.valid.body.selectedPhotoIds,
      ipAddr: clientIp(req),
    })
    res.json(result)
  },
)

router.post(
  '/:id/payments/confirm',
  requireRole('customer'),
  checkIds('id'),
  validate({ body: confirmBody }),
  async (req, res) => {
    const result = await confirmPayment(req.params.id, req.user, req.valid.body.params)
    res.json(result)
  },
)
