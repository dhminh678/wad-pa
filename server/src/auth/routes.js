// /api/auth — login and logout (docs/api/01-auth.md). Owner: Tuấn.
// Mounted WITHOUT requireAuth (login is public); logout adds requireAuth itself.
import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db/pool.js'
import { unauthorized } from '../http/errors.js'
import { validate } from '../http/validate.js'
import { signToken } from './jwt.js'
import { requireAuth } from './middleware.js'
import { burnPasswordCheck, verifyPassword } from './passwords.js'

export const router = Router()

// One message for a wrong password and an unknown e-mail (rubric criterion 5).
const LOGIN_FAILED = 'E-mail hoặc mật khẩu không đúng.'

// Both fields must be strings: an operator object such as {"$ne":null} is a 400 (S1).
const loginBody = z.strictObject({
  email: z.email({ error: 'Nhập e-mail hợp lệ.' }).max(254, { error: 'E-mail tối đa 254 ký tự.' }),
  password: z.string({ error: 'Nhập mật khẩu.' })
    .min(1, { error: 'Nhập mật khẩu.' })
    .max(200, { error: 'Mật khẩu tối đa 200 ký tự.' }),
})

router.post('/login', validate({ body: loginBody }), async (req, res) => {
  const { email, password } = req.valid.body
  const { rows } = await query(
    'SELECT id, name, role, password_hash, active FROM users WHERE email = $1',
    [email.toLowerCase()],
  )
  const user = rows[0]
  const valid = user?.active
    ? await verifyPassword(password, user.password_hash)
    : await burnPasswordCheck(password)
  if (!valid) throw unauthorized(LOGIN_FAILED)

  const { token } = signToken(user)
  res.json({ token, user: { id: user.id, name: user.name, role: user.role } })
})

// Revokes the presented token until it would have expired anyway.
router.post('/logout', requireAuth, async (req, res) => {
  await query(
    'INSERT INTO revoked_tokens (jti, expires_at) VALUES ($1, to_timestamp($2)) ON CONFLICT (jti) DO NOTHING',
    [req.user.jti, req.user.exp],
  )
  await query('DELETE FROM revoked_tokens WHERE expires_at < now()')
  res.json({ ok: true })
})
