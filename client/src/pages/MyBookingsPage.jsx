import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import useResource from '../hooks/useResource.js'
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncStates.jsx'
import { SiteFooter, SiteHeader } from '../components/SiteChrome.jsx'

const DATE_FORMAT = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
const MONEY_FORMAT = new Intl.NumberFormat('vi-VN')

function formatDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? isoDate : DATE_FORMAT.format(date)
}

// "Lịch chụp của tôi": the signed-in customer's own bookings (the server filters by the token),
// newest shoot first, each linking to its detail page.
export default function MyBookingsPage() {
  const { user, request } = useAuth()
  const loadBookings = useCallback(() => request('/api/bookings?sort=-date'), [request])
  const { status, data, error, retry } = useResource(`my-bookings:${user?.id}`, loadBookings)
  const items = data?.items ?? []

  return (
    <>
      <SiteHeader current="booking" />
      <main className="site-main gs-stack" id="main-content">
        <section className="gs-stack" aria-labelledby="my-bookings-title">
          <h1 id="my-bookings-title">Lịch chụp của tôi</h1>
          <p className="lead">Các booking của bạn. Lịch chỉ được giữ sau khi thanh toán cọc 30% thành công.</p>
        </section>

        {status === 'loading' && <LoadingState label="Đang tải lịch chụp của bạn…" />}
        {status === 'error' && <ErrorState error={error} onRetry={retry} label="Chưa tải được lịch chụp." />}
        {status === 'success' && items.length === 0 && (
          <EmptyState title="Bạn chưa có booking nào" headingLevel={2}>
            Hãy trò chuyện với studio ở trang chủ; booking được tạo sau khi bạn đồng ý khung giờ studio đề xuất.
          </EmptyState>
        )}
        {status === 'success' && items.length > 0 && (
          <ul className="gs-stack" aria-label="Danh sách booking">
            {items.map((booking) => (
              <li className="gs-card gs-stack" key={booking.id}>
                <h2><Link to={`/bookings/${encodeURIComponent(booking.id)}`}>{booking.id} · {booking.packageName}</Link></h2>
                <p>{formatDate(booking.date)} · Chụp {booking.shoot}{booking.room ? ` · ${booking.room}` : ''}</p>
                <p><strong>{booking.status}</strong> · {booking.paymentStatus} · Tổng {MONEY_FORMAT.format(booking.total)}đ</p>
              </li>
            ))}
          </ul>
        )}
        <p><Link to="/">Quay lại trang dịch vụ</Link></p>
      </main>
      <SiteFooter />
    </>
  )
}
