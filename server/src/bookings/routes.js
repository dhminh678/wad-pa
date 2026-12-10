// /api/bookings — create, list, get, PATCH (docs/api/04-bookings.md, 06-admin.md). Owner: Minh.
// Mounted at /api/bookings behind requireAuth; add requireRole(...) per route.
import { Router } from 'express'

export const router = Router()
