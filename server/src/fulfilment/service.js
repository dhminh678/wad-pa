// Photo selection (R5) and final receipt (R6, TN §2.9). Owner: Phúc.
import { withTx } from '../db/tx.js'
import { getById, setState } from '../bookings/repo.js'
import { toView } from '../bookings/view.js'
import { badRequest, conflict, forbidden, notFound } from '../http/errors.js'
import { listForBooking as listPhotos } from '../uploads/repo.js'

export async function saveSelectionInTx(db, booking, selectedPhotoIds) {
  if (!Array.isArray(selectedPhotoIds) || selectedPhotoIds.length === 0) {
    throw badRequest('Dữ liệu không hợp lệ.', { selectedPhotoIds: 'Chọn ít nhất 1 ảnh preview.' })
  }

  const unique = new Set(selectedPhotoIds)
  if (unique.size !== selectedPhotoIds.length) {
    throw badRequest('Dữ liệu không hợp lệ.', { selectedPhotoIds: 'Danh sách ảnh chọn không được trùng lặp.' })
  }

  const { rows: [pkg] } = await db.query(
    'SELECT edited_photos FROM packages WHERE id = $1',
    [booking.package_id],
  )
  const maxEdited = pkg?.edited_photos ?? 0
  if (selectedPhotoIds.length > maxEdited) {
    throw badRequest('Dữ liệu không hợp lệ.', {
      selectedPhotoIds: `Chỉ được chọn tối đa ${maxEdited} ảnh theo gói.`,
    })
  }

  const previews = await listPhotos(db, booking.id)
  const previewSet = new Set(previews.map((photo) => photo.id))
  const invalidId = selectedPhotoIds.find((id) => !previewSet.has(id))
  if (invalidId) {
    throw badRequest('Dữ liệu không hợp lệ.', {
      selectedPhotoIds: `Ảnh ${invalidId} không thuộc thư viện preview của booking ${booking.id}.`,
    })
  }

  if (booking.status === 'Đã hủy') {
    throw conflict('Booking đã hủy nên không thể chọn ảnh.')
  }
  if (booking.status === 'Hoàn thành') {
    throw conflict('Booking đã hoàn thành nên không thể sửa danh sách ảnh.')
  }
  if (booking.status !== 'Đã đặt lịch') {
    throw conflict('Chỉ được chọn ảnh sau khi booking Đã đặt lịch.')
  }
  if (booking.payment_status === 'Đã thanh toán đủ') {
    throw conflict('Đã thanh toán đủ 70% nên danh sách ảnh đã khóa.')
  }

  await db.query('DELETE FROM booking_selection WHERE booking_id = $1', [booking.id])
  await db.query(
    `INSERT INTO booking_selection (booking_id, photo_id)
     SELECT $1, unnest($2::text[])`,
    [booking.id, selectedPhotoIds],
  )
}

export async function savePhotoSelection(bookingId, user, selectedPhotoIds) {
  return withTx(async (db) => {
    const booking = await getById(db, bookingId, { forUpdate: true })
    if (!booking) throw notFound('Không tìm thấy booking.')
    if (user.role !== 'customer' || booking.customer_id !== user.id) throw forbidden()

    await saveSelectionInTx(db, booking, selectedPhotoIds)
    return toView(db, booking, user)
  })
}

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
