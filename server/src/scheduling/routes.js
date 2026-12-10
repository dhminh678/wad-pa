// POST /api/clash-check (docs/api/03-chat.md, R1). Owner: Minh.
// Mounted at /api/clash-check behind requireAuth → define router.post('/', requireRole('admin'), …).
import { Router } from 'express'

export const router = Router()
