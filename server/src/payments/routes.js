// /api/bookings/:id/deposit/payment, /payments/remaining, /payments/confirm (docs/api/07-payments.md). Owner: Phúc.
// Mounted at /api/bookings behind requireAuth; add requireRole('customer') per route.
import { Router } from 'express'

export const router = Router()
