// /api/auth — login and logout (docs/api/01-auth.md). Owner: Tuấn.
// Mounted WITHOUT requireAuth (login is public); logout adds requireAuth itself.
import { Router } from 'express'

export const router = Router()
