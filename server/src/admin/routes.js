// /api/admin — Admin accounts and settings (docs/api/06-admin.md). Owner: Tuấn (T5, Ngày 2).
// Mounted at /api/admin behind requireAuth; add requireRole('superadmin') per route.
import { Router } from 'express'

export const router = Router()
