// JWT: HS256 only, signed with JWT_SECRET, exp ≤ 24 h (config.jwtExpiresInSeconds).
import { randomUUID } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'

const ROLES = new Set(['customer', 'admin', 'staff', 'superadmin'])
const SIGN_OPTIONS = Object.freeze({ algorithm: 'HS256', expiresIn: config.jwtExpiresInSeconds })
const VERIFY_OPTIONS = Object.freeze({ algorithms: ['HS256'] })

export function signToken(user) {
  const jti = randomUUID()
  const token = jwt.sign({ sub: user.id, role: user.role, name: user.name, jti }, config.jwtSecret, SIGN_OPTIONS)
  return { token, jti }
}

// Returns the verified payload, or null for: another secret, alg other than HS256
// (including "none"), expired, edited payload, or a payload without the expected claims.
export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret, VERIFY_OPTIONS)
    const valid = payload && typeof payload === 'object'
      && typeof payload.sub === 'string' && ROLES.has(payload.role)
      && typeof payload.jti === 'string' && Number.isInteger(payload.exp)
    return valid ? payload : null
  } catch {
    return null
  }
}
