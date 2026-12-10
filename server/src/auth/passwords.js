// Password hashing with bcryptjs (pure JS: works with npm ci --ignore-scripts).
import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { config } from '../config.js'

export function hashPassword(plain) {
  return bcrypt.hash(plain, config.bcryptRounds)
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

// For an unknown e-mail: spend the same bcrypt time as a real check, then fail,
// so a wrong password and an unknown e-mail cannot be told apart by timing.
let dummyHash = null
export async function burnPasswordCheck(plain) {
  dummyHash ??= bcrypt.hashSync(randomBytes(16).toString('hex'), config.bcryptRounds)
  await bcrypt.compare(plain, dummyHash)
  return false
}
