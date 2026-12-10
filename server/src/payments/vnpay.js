// VNPay sandbox signing & HMAC-SHA512 return verification (R8, TN §2.6). Owner: Phúc.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { config } from '../config.js'
import { toGatewayAmount } from '../http/money.js'

const STUDIO_OFFSET_MS = 7 * 3600_000

export function formatVnpayDate(date) {
  const d = date instanceof Date ? date : new Date(date)
  const vn = new Date(d.getTime() + STUDIO_OFFSET_MS)
  const pad = (n) => String(n).padStart(2, '0')
  return `${vn.getUTCFullYear()}${pad(vn.getUTCMonth() + 1)}${pad(vn.getUTCDate())}${pad(vn.getUTCHours())}${pad(vn.getUTCMinutes())}${pad(vn.getUTCSeconds())}`
}

export function encodeVnpayValue(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, '+')
}

export function buildSignData(params) {
  return Object.entries(params)
    .filter(([key, value]) => (
      key !== 'vnp_SecureHash'
      && key !== 'vnp_SecureHashType'
      && value !== undefined
      && value !== null
      && String(value) !== ''
    ))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${encodeVnpayValue(key)}=${encodeVnpayValue(value)}`)
    .join('&')
}

export function signVnpay(params, secret = config.vnpay.hashSecret) {
  const signData = buildSignData(params)
  return createHmac('sha512', secret).update(Buffer.from(signData, 'utf8')).digest('hex')
}

export function buildPaymentUrl({
  paymentId,
  bookingId,
  kind,
  amount,
  createdAt,
  expiresAt,
  ipAddr = '127.0.0.1',
}) {
  const params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_Locale: 'vn',
    vnp_CurrCode: 'VND',
    vnp_TxnRef: paymentId,
    vnp_OrderInfo: `Thanh toan ${kind} ${bookingId}`,
    vnp_OrderType: 'other',
    vnp_Amount: String(toGatewayAmount(amount)),
    vnp_ReturnUrl: config.vnpay.returnUrl,
    vnp_IpAddr: ipAddr,
    vnp_CreateDate: formatVnpayDate(createdAt),
    vnp_ExpireDate: formatVnpayDate(expiresAt),
  }
  const query = buildSignData(params)
  const secureHash = signVnpay(params)
  const separator = config.vnpay.url.includes('?') ? '&' : '?'
  return `${config.vnpay.url}${separator}${query}&vnp_SecureHash=${secureHash}`
}

export function verifyReturnSignature(params) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return false
  if (!config.vnpay.hashSecret || !config.vnpay.tmnCode) return false
  if (typeof params.vnp_SecureHash !== 'string' || !/^[0-9a-f]{128}$/i.test(params.vnp_SecureHash)) return false
  if (params.vnp_TmnCode !== config.vnpay.tmnCode) return false

  const expected = signVnpay(params, config.vnpay.hashSecret)
  const actualBuf = Buffer.from(params.vnp_SecureHash.toLowerCase(), 'hex')
  const expectedBuf = Buffer.from(expected, 'hex')
  if (actualBuf.length !== expectedBuf.length) return false
  return timingSafeEqual(actualBuf, expectedBuf)
}
