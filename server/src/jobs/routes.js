// GET /api/staff/jobs, PATCH /api/staff/jobs/:id (docs/api/05-staff.md). Owner: Phúc.
// Mounted at /api/staff behind requireAuth → define router.get('/jobs', requireRole('staff'), …).
import { Router } from 'express'

export const router = Router()
