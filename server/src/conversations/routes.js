// /api/conversations (docs/api/03-chat.md). Owner: Minh.
// Mounted at /api/conversations behind requireAuth; add requireRole(...) per route.
import { Router } from 'express'

export const router = Router()
