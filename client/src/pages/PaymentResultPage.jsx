import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiError, describeApiError } from '../api/apiClient.js'
import { CUSTOMER_API_ENDPOINTS } from '../api/customerEndpoints.js'
import { useAuth } from '../auth/useAuth.js'
import { SiteFooter, SiteHeader } from '../components/SiteChrome.jsx'
import '../styles/customerFlow.css'

function formatCurrency(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0đ'
  return `${new Intl.NumberFormat('vi-VN').format(value)}đ`
}

function parseVnpAmount(rawAmount) {
  const num = Number(rawAmount)
  if (!Number.isFinite(num) || num <= 0) return null
  return Math.round(num / 100)
}

function extractBookingId(orderInfo) {
  if (typeof orderInfo !== 'string') return ''
  const match = /\b(GS-\d+)\b/i.exec(orderInfo)
  return match ? match[1].toUpperCase() : ''
}

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams()
  const { user, isAuthenticated, request } = useAuth()
  const isCustomer = isAuthenticated && user?.role === 'customer'

  const vnpParams = useMemo(() => {
    const collected = {}
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('vnp_')) collected[key] = value
    }
    return collected
  }, [searchParams])

  const hasVnpParams = Object.keys(vnpParams).length > 0 && Boolean(vnpParams.vnp_TxnRef)
  const bookingId = extractBookingId(vnpParams.vnp_OrderInfo || '') || (searchParams.get('bookingId') || '').trim().toUpperCase()
  const amountFromQuery = parseVnpAmount(vnpParams.vnp_Amount)
  const kindLabel = /remaining/i.test(vnpParams.vnp_OrderInfo || '') ? 'Thanh toán 70% còn lại' : 'Đặt cọc 30%'

  const canConfirm = isCustomer && hasVnpParams && Boolean(bookingId)
  const requestKey = canConfirm ? `${bookingId}|${vnpParams.vnp_TxnRef || ''}|${vnpParams.vnp_SecureHash || ''}` : ''

  const [outcome, setOutcome] = useState({ key: '', result: null, error: null })
  const pendingConfirmRef = useRef({ key: '', promise: null })

  const matchedOutcome = canConfirm && outcome.key === requestKey ? outcome : null
  const confirmResult = matchedOutcome?.result ?? null
  const confirmError = matchedOutcome?.error ?? null
  const isConfirming = Boolean(canConfirm && !matchedOutcome)

  useEffect(() => {
    if (!canConfirm) return undefined

    // In React StrictMode (npm run dev), the first effect mount is cleaned up before the
    // request settles. Reuse the in-flight promise on the second mount so confirm runs once
    // and the visible mount still receives the result and updates derived confirming state.
    let promise
    if (pendingConfirmRef.current.key === requestKey && pendingConfirmRef.current.promise) {
      promise = pendingConfirmRef.current.promise
    } else {
      promise = request(CUSTOMER_API_ENDPOINTS.confirmGatewayPayment(bookingId), {
        method: 'POST',
        body: { params: vnpParams },
      })
      pendingConfirmRef.current = { key: requestKey, promise }
    }

    let active = true

    promise
      .then((result) => {
        if (!active) return
        setOutcome({ key: requestKey, result, error: null })
      })
      .catch((error) => {
        if (!active) return
        setOutcome({
          key: requestKey,
          result: null,
          error: {
            status: error instanceof ApiError ? error.status : null,
            code: error instanceof ApiError ? error.code : null,
            message: describeApiError(error, 'Không thể xác nhận kết quả thanh toán với máy chủ.'),
          },
        })
      })

    return () => {
      active = false
    }
  }, [bookingId, canConfirm, request, requestKey, vnpParams])

  const badgeProps = isConfirming
    ? { className: 'badge badge--wait', symbol: '◷', text: 'Đang xác minh chữ ký VNPay' }
    : confirmResult?.result === 'success'
      ? { className: 'badge badge--ok', symbol: '✓', text: 'Thanh toán thành công' }
      : (confirmResult?.result === 'failure' || confirmError)
        ? { className: 'badge badge--bad', symbol: '✕', text: 'Thanh toán chưa hoàn tất' }
        : { className: 'badge badge--wait', symbol: '◷', text: 'Kết quả thanh toán VNPay' }

  const backPath = bookingId ? `/bookings/${bookingId}` : '/bookings'

  return (
    <>
      <SiteHeader current="booking" />
      <main className="site-main login-main" id="main-content">
        <section className="gs-card gateway-card" aria-labelledby="payment-result-title">
          <p>
            <span className={badgeProps.className}>
              <span aria-hidden="true">{badgeProps.symbol}</span> {badgeProps.text}
            </span>
          </p>
          <h1 id="payment-result-title">Kết quả thanh toán VNPay</h1>
          <p className="muted">
            Hệ thống luôn xác minh chữ ký HMAC-SHA512, số tiền và thời hạn giao dịch ở máy chủ trước khi cập nhật booking.
          </p>

          {!isCustomer ? (
            <div className="chat-auth-banner" role="alert">
              <p>
                Vui lòng đăng nhập bằng tài khoản <strong>Khách hàng</strong> để hoàn tất xác minh giao dịch
                {bookingId ? <> cho booking <code>{bookingId}</code></> : ''}.
              </p>
              <Link className="gs-btn gs-btn--primary" to="/login">
                Đăng nhập tài khoản Khách hàng
              </Link>
            </div>
          ) : !hasVnpParams || !bookingId ? (
            <div className="chat-feedback-error" role="alert">
              Thiếu tham số trả về hợp lệ từ cổng thanh toán VNPay hoặc không xác định được mã booking.
            </div>
          ) : (
            <>
              <dl className="details">
                <div><dt>Mã booking</dt><dd><strong>{bookingId}</strong></dd></div>
                <div><dt>Mã giao dịch</dt><dd><code>{vnpParams.vnp_TxnRef}</code></dd></div>
                <div><dt>Loại khoản thu</dt><dd>{kindLabel}</dd></div>
                {amountFromQuery !== null && (
                  <div><dt>Số tiền</dt><dd><strong>{formatCurrency(amountFromQuery)}</strong></dd></div>
                )}
              </dl>

              {isConfirming && (
                <div className="note" role="status" aria-live="polite">
                  Đang gửi tham số VNPay lên máy chủ để xác minh chữ ký và kiểm tra lại lịch...
                </div>
              )}

              {confirmError && (
                <div className="chat-feedback-error" role="alert">
                  <p>
                    <strong>
                      Xác nhận không thành công{confirmError.status ? ` (HTTP ${confirmError.status})` : ''}:
                    </strong>
                  </p>
                  <p>{confirmError.message}</p>
                </div>
              )}

              {confirmResult && (() => {
                const remainingAmount = (
                  confirmResult.remaining === null
                  || confirmResult.remaining === undefined
                  || confirmResult.remaining === ''
                )
                  ? null
                  : Number(confirmResult.remaining)
                const hasPositiveRemaining = (
                  Number.isFinite(remainingAmount)
                  && remainingAmount > 0
                  && confirmResult.paymentStatus !== 'Đã thanh toán đủ'
                )
                return (
                  <div
                    className={confirmResult.result === 'success' ? 'chat-feedback-ok' : 'chat-feedback-error'}
                    role={confirmResult.result === 'success' ? 'status' : 'alert'}
                    aria-live="polite"
                  >
                    <p>
                      <strong>
                        {confirmResult.result === 'success'
                          ? (confirmResult.kind === 'remaining'
                            ? 'Đã xác nhận thanh toán đủ 100%.'
                            : 'Đã xác nhận đặt cọc 30% thành công và giữ lịch chụp.')
                          : 'Giao dịch thanh toán không thành công hoặc đã bị hủy.'}
                      </strong>
                    </p>
                    <p className="meta">
                      Trạng thái booking: <strong>{confirmResult.bookingStatus}</strong>
                      {' · '}
                      Thanh toán: <strong>{confirmResult.paymentStatus}</strong>
                      {hasPositiveRemaining && (
                        <>
                          {' · '}
                          Còn lại: <strong>{formatCurrency(remainingAmount)}</strong>
                        </>
                      )}
                    </p>
                  </div>
                )
              })()}
            </>
          )}

          <Link className="gs-btn gs-btn--primary gs-btn--block" to={backPath}>
            {bookingId ? `Quay lại chi tiết booking ${bookingId}` : 'Xem danh sách lịch chụp của tôi'}
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
