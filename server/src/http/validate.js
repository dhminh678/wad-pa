// Request validation with zod (TN §1.4): every body, path and query value is checked
// before it is used; a bad request gets 400 with one message per field.
//
//   router.post('/x', validate({ body: z.strictObject({ … }) }), (req, res) => { req.valid.body … })
//   validate({ body, message: 'Dữ liệu tài khoản không hợp lệ.' })  // endpoint-specific 400 message
//
// Use z.strictObject (or .strict()) so an unknown field is refused, never stored.
// Money fields (price, total, deposit, remaining, amount) in a body are always refused (R3).
import { badRequest, MESSAGES } from './errors.js'
import { MONEY_FIELDS } from './money.js'

const UNKNOWN_FIELD = 'Trường này không được hỗ trợ.'

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

// Converts zod issues to { field: message } — the first message per field wins.
export function issuesToFields(issues, root = 'body') {
  const fields = {}
  const put = (key, message) => {
    if (!(key in fields)) fields[key] = message
  }
  for (const issue of issues) {
    const base = issue.path?.length ? issue.path.join('.') : ''
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys || []) put(base ? `${base}.${key}` : key, UNKNOWN_FIELD)
    } else {
      put(base || root, issue.message)
    }
  }
  return fields
}

function check(schema, value, part, valid) {
  const result = schema.safeParse(value)
  if (result.success) {
    valid[part] = result.data
    return {}
  }
  return issuesToFields(result.error.issues, part)
}

export function validate({ body, query, params, message = MESSAGES.validation } = {}) {
  return (req, res, next) => {
    const valid = req.valid || {}
    let fields = {}

    if (params) fields = { ...fields, ...check(params, req.params, 'params', valid) }
    if (query) fields = { ...fields, ...check(query, req.query ?? {}, 'query', valid) }
    if (body) {
      const value = req.body === undefined ? {} : req.body
      if (!isPlainObject(value)) {
        fields.body = 'Body phải là một đối tượng JSON.'
      } else {
        for (const key of MONEY_FIELDS) {
          if (Object.hasOwn(value, key)) fields[key] = MESSAGES.serverPrice
        }
        fields = { ...check(body, value, 'body', valid), ...fields }
      }
    }

    if (Object.keys(fields).length) return next(badRequest(message, fields))
    req.valid = valid
    next()
  }
}
