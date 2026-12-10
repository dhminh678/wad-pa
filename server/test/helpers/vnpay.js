// VNPay sandbox test helper (TN §8.2). Owner: Phúc.
// Mirrors the exact HMAC-SHA512 parameter sorting & encoding used by server/src/payments/vnpay.js.
import { createHmac } from 'node:crypto'

export function formatVnpayDate(date = new Date()) {
  // VNPay timestamps use studio time (+07:00), independent of the OS timezone.
  const vn = new Date(date.getTime() + 7 * 3600_000)
  const pad = (n) => String(n).padStart(2, '0')
  return `${vn.getUTCFullYear()}${pad(vn.getUTCMonth() + 1)}${pad(vn.getUTCDate())}${pad(vn.getUTCHours())}${pad(vn.getUTCMinutes())}${pad(vn.getUTCSeconds())}`
}

function encodeVnpayValue(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, '+')
}

export function signVnpay(params, secret) {
  const entries = Object.entries(params)
    .filter(([key, value]) => key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType' && value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  const signData = entries.map(([key, value]) => `${encodeVnpayValue(key)}=${encodeVnpayValue(value)}`).join('&')
  return createHmac('sha512', secret).update(Buffer.from(signData, 'utf8')).digest('hex')
}

export function buildSignedReturnParams({
  paymentId,
  bookingId,
  kind = 'deposit',
  amount,
  responseCode = '00',
  tmnCode = process.env.VNP_TMN_CODE,
  secret = process.env.VNP_HASH_SECRET,
  payDate = new Date(),
  transactionNo = '14000001',
}) {
  const params = {
    vnp_Amount: String(amount * 100),
    vnp_BankCode: 'NCB',
    vnp_BankTranNo: `VNP${transactionNo}`,
    vnp_CardType: 'ATM',
    vnp_OrderInfo: `Thanh toan ${kind} ${bookingId}`,
    vnp_PayDate: formatVnpayDate(payDate),
    vnp_ResponseCode: responseCode,
    vnp_TmnCode: tmnCode,
    vnp_TransactionNo: transactionNo,
    vnp_TransactionStatus: responseCode,
    vnp_TxnRef: paymentId,
  }
  return { ...params, vnp_SecureHash: signVnpay(params, secret) }
}
