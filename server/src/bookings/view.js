// bookings.view.toView (TN §2.4, §5.2). Owner: Minh.
// SCAFFOLD: the PA#3 fields only. Minh adds the PA#4 fields (assignments, payments,
// pendingPayment, lateReceived, …) WITHOUT renaming the existing ones.
import { formatRange } from '../http/timeRange.js'
import { listForBooking as listPhotos } from '../uploads/repo.js'
import { listForBooking as listReminders } from '../reminders/service.js'

export async function toView(db, row, viewer) {
  const { rows: [names] } = await db.query(
    `SELECT u.name AS customer_name, p.name AS package_name, p.edited_photos
       FROM users u, packages p
      WHERE u.id = $1 AND p.id = $2`,
    [row.customer_id, row.package_id],
  )
  const { rows: selected } = await db.query(
    'SELECT photo_id FROM booking_selection WHERE booking_id = $1 ORDER BY photo_id',
    [row.id],
  )
  const cancelled = row.status === 'Đã hủy'
  return {
    id: row.id,
    conversationId: row.conversation_id,
    customerId: row.customer_id,
    customerName: names?.customer_name ?? '',
    packageId: row.package_id,
    packageName: names?.package_name ?? '',
    date: row.day,
    makeup: formatRange(row.makeup_start, row.makeup_end),
    shoot: formatRange(row.shoot_start, row.shoot_end),
    room: row.room,
    status: row.status,
    paymentStatus: row.payment_status,
    total: row.total,
    deposit: row.deposit,
    remaining: row.remaining_due,
    maxEditedPhotos: names?.edited_photos ?? 0,
    previewPhotos: await listPhotos(db, row.id),
    selectedPhotoIds: selected.map((item) => item.photo_id),
    finalFileLink: row.final_file_link,
    reminders: cancelled ? [] : await listReminders(db, row.id),
    cancelled,
  }
}
