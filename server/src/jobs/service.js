// jobs.service (TN §2.7, §5.2). Owner: Phúc.
// Jobs are never deleted; lock state is computed dynamically from booking/payment state.
import { insertJobs, updateJobStaff } from './repo.js'

function bookingSuffix(bookingId) {
  return bookingId.startsWith('GS-') ? bookingId.slice(3) : bookingId
}

export async function createForBooking(db, booking) {
  const num = bookingSuffix(booking.id)
  const items = []
  if (booking.makeup_artist_id && booking.makeup_start !== null && booking.makeup_end !== null) {
    items.push({ id: `job-${num}-makeup`, bookingId: booking.id, staffId: booking.makeup_artist_id, work: 'Make-up' })
  }
  items.push({ id: `job-${num}-photo`, bookingId: booking.id, staffId: booking.photographer_id, work: 'Chụp ảnh' })
  items.push({ id: `job-${num}-edit`, bookingId: booking.id, staffId: booking.editor_id, work: 'Chỉnh ảnh' })
  await insertJobs(db, items)
}

export async function syncSchedule(db, booking) {
  if (booking.makeup_artist_id) {
    await updateJobStaff(db, booking.id, 'Make-up', booking.makeup_artist_id)
  }
  await updateJobStaff(db, booking.id, 'Chụp ảnh', booking.photographer_id)
  await updateJobStaff(db, booking.id, 'Chỉnh ảnh', booking.editor_id)
}

export async function lockForBooking(db, bookingId) {
  // Jobs remain in the table with their last status; PATCH /api/staff/jobs/:id enforces
  // lock rules against booking.status ('Đã hủy' / 'Hoàn thành') and payment state.
}
