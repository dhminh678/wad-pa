// Path ids are checked before they reach the database (S1, TN §3).
import { badRequest } from './errors.js'

export const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

export function isValidId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value)
}

// Returns the validated id or throws 400 with a message for that path field.
export function requireId(value, field = 'id') {
  if (!isValidId(value)) throw badRequest('Mã không hợp lệ.', { [field]: 'Mã chỉ gồm chữ, số, "-" hoặc "_" (tối đa 64 ký tự).' })
  return value
}

// Express middleware: validates every named route param, e.g. router.get('/:id', checkIds('id'), …).
export function checkIds(...names) {
  return (req, res, next) => {
    for (const name of names) requireId(req.params[name], name)
    next()
  }
}
