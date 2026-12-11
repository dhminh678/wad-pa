// bookings.view.toView (TN §2.4, §5.2). Owner: Minh.
// Preserve PA#3 fields and compose the PA#4 payment fields using Phúc's fixed helpers.
import { formatRange } from '../http/timeRange.js'
import { listForBooking as listPhotos } from '../uploads/repo.js'
import { listForBooking as listReminders } from '../reminders/service.js'
import {
  listForBooking as listPayments,
  getPendingForBooking,
  listLateForBooking,
  findPending,
} from '../payments/repo.js'

import { restrictions } from './locks.js'

const RECEIVED_DEPOSIT_STATES = new Set(['Đã nhận cọc, chờ đổi giờ', 'Đã cọc 30%', 'Đã thanh toán đủ'])
const formatVnd = new Intl.NumberFormat('vi-VN')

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
  const { rows: staff } = await db.query('SELECT id,name FROM users WHERE id=ANY($1::text[])', [[row.makeup_artist_id, row.photographer_id, row.editor_id].filter(Boolean)])
  const byId = new Map(staff.map(item => [item.id, item.name]))
  const { rows: jobs } = await db.query('SELECT work,status FROM jobs WHERE booking_id=$1', [row.id])
  const locks = restrictions(row, jobs, await findPending(db, row.id))
  const cancelled = row.status === 'Đã hủy'
  const isOwner = viewer?.role === 'customer' && viewer.id === row.customer_id
  const isAdmin = viewer?.role === 'admin'
  return {
    id: row.id,
    headcount: row.headcount,
    unitPrice: row.headcount ? row.total / row.headcount : null,
    assignments: { makeupArtist: byId.get(row.makeup_artist_id) ?? null, photographer: byId.get(row.photographer_id) ?? '', editor: byId.get(row.editor_id) ?? '' },
    extras: row.extras,
    ...locks,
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
    payments: await listPayments(db, row.id, { viewer }),
    ...(isOwner ? { pendingPayment: await getPendingForBooking(db, row.id) } : {}),
    depositReceived: RECEIVED_DEPOSIT_STATES.has(row.payment_status),
    slotNotice: row.payment_status === 'Đã nhận cọc, chờ đổi giờ'
      ? `Đã nhận cọc ${formatVnd.format(row.deposit)}đ nhưng lịch vừa bị trùng, studio sẽ liên hệ đổi giờ.`
      : '',
    ...(isAdmin ? { lateReceived: await listLateForBooking(db, row.id) } : {}),
    maxEditedPhotos: names?.edited_photos ?? 0,
    previewPhotos: await listPhotos(db, row.id),
    selectedPhotoIds: selected.map((item) => item.photo_id),
    finalFileLink: row.final_file_link,
    reminders: cancelled ? [] : await listReminders(db, row.id),
    cancelled,
  }
}
