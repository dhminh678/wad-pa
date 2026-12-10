// The ONLY module that reads process.env (AGENTS.md, S2).
// Every variable here is listed in server/.env.example. Secrets (JWT_SECRET,
// DATABASE_URL, VNP_HASH_SECRET, SMTP_PASS) have no fallback value in code.
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const env = process.env
const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const errors = []

const text = (name, defaultValue = '') => {
  const value = env[name]
  return value === undefined ? defaultValue : String(value).trim()
}

const required = (name) => {
  const value = text(name)
  if (!value) errors.push(`${name} chưa được đặt (xem server/.env.example).`)
  return value
}

const integer = (name, defaultValue, { min, max } = {}) => {
  const raw = text(name)
  if (raw === '') return defaultValue
  const value = Number(raw)
  if (!Number.isInteger(value) || (min !== undefined && value < min) || (max !== undefined && value > max)) {
    errors.push(`${name} phải là số nguyên${min !== undefined ? ` ≥ ${min}` : ''}${max !== undefined ? ` và ≤ ${max}` : ''}.`)
    return defaultValue
  }
  return value
}

// JWT_EXPIRES_IN: "<n>" seconds or "<n>s|m|h"; the rubric allows at most 24 hours.
const durationSeconds = (name, defaultValue) => {
  const raw = text(name, defaultValue)
  const match = /^(\d+)\s*([smh]?)$/.exec(raw)
  const seconds = match ? Number(match[1]) * ({ '': 1, s: 1, m: 60, h: 3600 })[match[2]] : NaN
  if (!Number.isFinite(seconds) || seconds < 60 || seconds > 24 * 3600) {
    errors.push(`${name} phải trong khoảng 1m–24h (ví dụ 8h).`)
    return 8 * 3600
  }
  return seconds
}

// APP_NOW: ISO date-time; without an offset it is read in studio time (+07:00).
const appNow = (() => {
  const raw = text('APP_NOW')
  if (!raw) return null
  const withOffset = /(Z|[+-]\d{2}:\d{2})$/i.test(raw) ? raw : `${raw}+07:00`
  const parsed = new Date(withOffset)
  if (Number.isNaN(parsed.getTime())) {
    errors.push('APP_NOW phải là thời điểm ISO, ví dụ 2026-10-23T14:00:00+07:00.')
    return null
  }
  return parsed
})()

const corsOrigin = text('CORS_ORIGIN')
if (corsOrigin === '*') errors.push('CORS_ORIGIN không được là "*"; để trống hoặc ghi đúng một origin.')

export const config = Object.freeze({
  serverRoot,
  port: integer('PORT', 3001, { min: 0, max: 65535 }),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresInSeconds: durationSeconds('JWT_EXPIRES_IN', '8h'),
  bcryptRounds: integer('BCRYPT_ROUNDS', 10, { min: 4, max: 15 }),
  corsOrigin,
  uploadDir: path.resolve(serverRoot, text('UPLOAD_DIR', '../uploads')),
  maxUploadBytes: integer('MAX_UPLOAD_BYTES', 10 * 1024 * 1024, { min: 1 }),
  appNow,
  paymentTtlMinutes: integer('PAYMENT_TTL_MINUTES', 15, { min: 1, max: 24 * 60 }),
  vnpay: Object.freeze({
    tmnCode: text('VNP_TMN_CODE'),
    hashSecret: text('VNP_HASH_SECRET'),
    url: text('VNP_URL', 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'),
    returnUrl: text('VNP_RETURN_URL', 'http://localhost:4173/thanh-toan/ket-qua'),
  }),
  smtp: Object.freeze({
    host: text('SMTP_HOST', 'localhost'),
    port: integer('SMTP_PORT', 1025, { min: 1, max: 65535 }),
    user: text('SMTP_USER'),
    pass: text('SMTP_PASS'),
    from: text('MAIL_FROM', 'GradStudio <no-reply@gradstudio.test>'),
  }),
  studio: Object.freeze({
    name: text('STUDIO_NAME', 'GradStudio'),
    address: text('STUDIO_ADDRESS'),
  }),
  reminderIntervalSeconds: integer('REMINDER_INTERVAL_SECONDS', 0, { min: 0 }),
})

// Problems found while reading the environment; server.js and seed.js stop on any.
export const configErrors = Object.freeze([...errors])

export function assertConfig() {
  if (configErrors.length) {
    const error = new Error(`Cấu hình không hợp lệ:\n- ${configErrors.join('\n- ')}`)
    error.code = 'CONFIG_INVALID'
    throw error
  }
}
