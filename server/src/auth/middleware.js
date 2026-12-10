// requireAuth: 401 for no token, another secret, alg none, expired, edited payload,
// revoked (logout) token, or an account that no longer exists / is inactive.
// requireRole: 403 when the role in the token is not allowed. The role comes ONLY from the token.
//
// app.js already puts requireAuth in front of every protected prefix
// (/api/admin, /api/conversations, /api/clash-check, /api/staff, /api/bookings);
// module routers only add requireRole(...) per route.
import { query } from '../db/pool.js'
import { forbidden, unauthorized } from '../http/errors.js'
import { verifyToken } from './jwt.js'

const BEARER = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*)$/

export async function requireAuth(req, res, next) {
  const match = BEARER.exec(req.get('authorization') || '')
  const payload = match ? verifyToken(match[1]) : null
  if (!payload) throw unauthorized()

  const { rows } = await query(
    `SELECT u.role, u.active,
            EXISTS (SELECT 1 FROM revoked_tokens r WHERE r.jti = $2) AS revoked
       FROM users u
      WHERE u.id = $1`,
    [payload.sub, payload.jti],
  )
  const account = rows[0]
  if (!account || !account.active || account.revoked || account.role !== payload.role) throw unauthorized()

  req.user = { id: payload.sub, role: payload.role, name: payload.name, jti: payload.jti, exp: payload.exp }
  next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized())
    if (!roles.includes(req.user.role)) return next(forbidden())
    next()
  }
}
