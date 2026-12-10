// PUT /api/bookings/:id/selection, POST /api/bookings/:id/receive (docs/api/07-payments.md). Owner: Phúc.
// Mounted at /api/bookings behind requireAuth; add requireRole('customer') per route.
import { Router } from 'express'
import { z } from 'zod'
import { requireRole } from '../auth/middleware.js'
import { checkIds } from '../http/ids.js'
import { validate } from '../http/validate.js'
import { receivePhotos } from './service.js'

export const router = Router()

const emptyObject = z.strictObject({})

router.post(
  '/:id/receive',
  requireRole('customer'),
  checkIds('id'),
  validate({ body: emptyObject, query: emptyObject }),
  async (req, res) => {
    res.json(await receivePhotos(req.params.id, req.user))
  },
)
