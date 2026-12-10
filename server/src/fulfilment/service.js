// Final receipt (R6, TN §2.9). Owner: Phúc.
import { withTx } from '../db/tx.js'
import { getById, setState } from '../bookings/repo.js'
import { toView } from '../bookings/view.js'
import { conflict, forbidden, notFound } from '../http/errors.js'

export async function receivePhotos(bookingId, user) {
  return withTx(async (db) => {
    const booking = await getById(db, bookingId, { forUpdate: true })
    if (!booking) throw notFound('Không tìm thấy booking.')
    if (user.role !== 'customer' || booking.customer_id !== user.id) throw forbidden()
    if (booking.status !== 'Đã đặt lịch'
      || booking.payment_status !== 'Đã thanh toán đủ'
      || !booking.final_file_link.trim()) {
      throw conflict('Chưa đủ điều kiện nhận ảnh: cần thanh toán đủ 100% và có link file hoàn thiện từ studio.')
    }

    // setState owns both writes. Keep view construction in this transaction too,
    // so an error cannot leave a completed booking behind a failed response.
    const completed = await setState(db, bookingId, { status: 'Hoàn thành' })
    return toView(db, completed, user)
  })
}
