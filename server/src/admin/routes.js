// /api/admin — Admin accounts and settings (docs/api/06-admin.md, TN §2.10). Owner: Tuấn (T5).
// Mounted at /api/admin behind requireAuth; every route here is Superadmin only.
import { Router } from 'express'
import { z } from 'zod'
import { requireRole } from '../auth/middleware.js'
import { hashPassword } from '../auth/passwords.js'
import { pool } from '../db/pool.js'
import { withTx } from '../db/tx.js'
import { badRequest, conflict } from '../http/errors.js'
import { isValidTime, toMinutes } from '../http/timeRange.js'
import { validate } from '../http/validate.js'
import { findTaken, getSettings, insertAdmin, listAdminAccounts, saveSettings } from './repo.js'

export const router = Router()
router.use(requireRole('superadmin'))

// ---- Admin accounts ----------------------------------------------------------------

const NAME_MESSAGE = 'Nhập họ tên từ 2 đến 100 ký tự.'
const EMAIL_MESSAGE = 'Nhập e-mail hợp lệ.'
const PASSWORD_MESSAGE = 'Mật khẩu từ 8 đến 72 ký tự.'
const EMAIL_TAKEN = 'E-mail đã được dùng cho một tài khoản khác.'
const NAME_TAKEN = 'Tên đã được dùng cho một tài khoản khác.'

// No `role` here: it is an unknown field (400); the new account is always an Admin.
const accountBody = z.strictObject({
  name: z.string({ error: NAME_MESSAGE }).trim().min(2, { error: NAME_MESSAGE }).max(100, { error: NAME_MESSAGE }),
  email: z.email({ error: EMAIL_MESSAGE }).max(254, { error: EMAIL_MESSAGE }),
  password: z.string({ error: PASSWORD_MESSAGE }).min(8, { error: PASSWORD_MESSAGE }).max(72, { error: PASSWORD_MESSAGE }),
})

router.get('/accounts', async (req, res) => {
  res.json({ items: await listAdminAccounts(pool) })
})

router.post('/accounts', validate({ body: accountBody, message: 'Dữ liệu tài khoản không hợp lệ.' }), async (req, res) => {
  const { name, password } = req.valid.body
  const email = req.valid.body.email.toLowerCase()
  const passwordHash = await hashPassword(password)

  const account = await withTx(async (db) => {
    const taken = await findTaken(db, { email, name })
    if (taken.email || taken.name) throw takenError(taken)
    try {
      return await insertAdmin(db, { name, email, passwordHash })
    } catch (error) {
      // Two requests at the same moment: the unique index decides.
      if (error.code === '23505') throw takenError({ email: /email/.test(error.constraint || ''), name: /name/.test(error.constraint || '') })
      throw error
    }
  })
  res.status(201).json(account)
})

function takenError(taken) {
  const fields = {}
  if (taken.email) fields.email = EMAIL_TAKEN
  if (taken.name) fields.name = NAME_TAKEN
  return conflict(taken.email ? EMAIL_TAKEN : NAME_TAKEN, fields)
}

// ---- Settings ----------------------------------------------------------------------

const TIME_MESSAGE = 'Nhập giờ theo HH:MM.'
const CLOSING_MESSAGE = 'Giờ đóng cửa phải sau giờ mở cửa.'
const WEEKEND_CLOSING_MESSAGE = 'Giờ đóng cửa cuối tuần phải sau giờ mở cửa cuối tuần.'
const HOURS_MESSAGE = 'Nhập số giờ nguyên từ 1 đến 168.'
const UNKNOWN_FIELD = 'Trường này không được hỗ trợ.'
const SETTINGS_FIELDS = ['openingTime', 'closingTime', 'weekendOpeningTime', 'weekendClosingTime', 'reminderHoursBefore']
const OPTIONAL = new Set(['weekendOpeningTime', 'weekendClosingTime'])

const toBody = (settings) => ({
  openingTime: settings.openingTime,
  closingTime: settings.closingTime,
  weekendOpeningTime: settings.weekendOpeningTime,
  weekendClosingTime: settings.weekendClosingTime,
  reminderHoursBefore: settings.reminderHoursBefore,
})

// Checks every field at once (the answer names each bad field), including the
// closing-after-opening rules. Missing weekend times fall back to the stored ones.
function checkSettings(body, stored) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { fields: { body: 'Body phải là một đối tượng JSON.' } }
  }
  const fields = {}
  for (const key of Object.keys(body)) if (!SETTINGS_FIELDS.includes(key)) fields[key] = UNKNOWN_FIELD

  for (const key of ['openingTime', 'closingTime', 'weekendOpeningTime', 'weekendClosingTime']) {
    if (OPTIONAL.has(key) && body[key] === undefined) continue
    if (!isValidTime(body[key])) fields[key] = TIME_MESSAGE
  }
  const hours = body.reminderHoursBefore
  if (!Number.isInteger(hours) || hours < 1 || hours > 168) fields.reminderHoursBefore = HOURS_MESSAGE

  const value = {
    openingTime: body.openingTime,
    closingTime: body.closingTime,
    weekendOpeningTime: body.weekendOpeningTime ?? stored.weekendOpeningTime,
    weekendClosingTime: body.weekendClosingTime ?? stored.weekendClosingTime,
    reminderHoursBefore: hours,
  }
  if (!fields.openingTime && !fields.closingTime && toMinutes(value.closingTime) <= toMinutes(value.openingTime)) {
    fields.closingTime = CLOSING_MESSAGE
  }
  if (!fields.weekendOpeningTime && !fields.weekendClosingTime
    && toMinutes(value.weekendClosingTime) <= toMinutes(value.weekendOpeningTime)) {
    fields.weekendClosingTime = WEEKEND_CLOSING_MESSAGE
  }
  return Object.keys(fields).length ? { fields } : { value }
}

router.get('/settings', async (req, res) => {
  res.json(toBody(await getSettings(pool)))
})

router.put('/settings', async (req, res) => {
  const saved = await withTx(async (db) => {
    await db.query('SELECT 1 FROM settings WHERE id = 1 FOR UPDATE')
    const stored = await getSettings(db)
    const { fields, value } = checkSettings(req.body ?? {}, stored)
    if (fields) throw badRequest('Cài đặt không hợp lệ.', fields)
    await saveSettings(db, {
      openingMin: toMinutes(value.openingTime),
      closingMin: toMinutes(value.closingTime),
      weekendOpeningMin: toMinutes(value.weekendOpeningTime),
      weekendClosingMin: toMinutes(value.weekendClosingTime),
      reminderHoursBefore: value.reminderHoursBefore,
    })
    return getSettings(db)
  })
  res.json(toBody(saved))
})
