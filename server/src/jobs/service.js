// jobs.service (TN §2.7, §5.2). Owner: Phúc.
// Jobs are never deleted; lock state is computed dynamically from booking/payment state.
import { realNow } from '../clock.js'
import { pool } from '../db/pool.js'
import { withTx } from '../db/tx.js'
import { conflict, forbidden, notFound } from '../http/errors.js'
import { formatRange } from '../http/timeRange.js'
import { expireStalePending, findPending, toStudioHHMM } from '../payments/repo.js'
import {
  getJobWithContext,
  insertJobs,
  listByStaffId,
  updateJobStaff,
  updateStatus,
} from './repo.js'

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

export async function lockForBooking(_db, _bookingId) {
  // Jobs remain in the table with their last status; PATCH /api/staff/jobs/:id enforces
  // lock rules against booking.status ('Đã hủy' / 'Hoàn thành') and payment state.
}

export function evaluateJobLock(job, pendingRemaining, targetStatus = null) {
  if (job.booking_status === 'Đã hủy') {
    return { locked: true, lockReason: 'Booking đã hủy' }
  }
  if (job.booking_status === 'Hoàn thành') {
    return { locked: true, lockReason: 'Booking đã hoàn thành.' }
  }

  if (job.work === 'Make-up' || job.work === 'Chụp ảnh') {
    if (job.payment_status === 'Đã thanh toán đủ') {
      return { locked: true, lockReason: 'Khách đã thanh toán đủ 70% còn lại.' }
    }
    if (job.status === 'Hoàn thành' && pendingRemaining) {
      if (!targetStatus || targetStatus !== 'Hoàn thành') {
        return {
          locked: true,
          lockReason: `Khách đang thanh toán đến ${toStudioHHMM(pendingRemaining.expires_at)}.`,
        }
      }
    }
    return { locked: false, lockReason: '' }
  }

  // Chỉnh ảnh
  if ((job.final_file_link || '').trim() !== '') {
    return { locked: true, lockReason: 'Admin đã gắn link file hoàn thiện.' }
  }
  if (job.payment_status !== 'Đã thanh toán đủ') {
    if (!targetStatus || targetStatus !== 'Chưa bắt đầu') {
      return { locked: true, lockReason: 'Khách chưa thanh toán 70% còn lại.' }
    }
  }
  return { locked: false, lockReason: '' }
}

function formatJobSchedule(job) {
  if (job.work === 'Make-up') {
    return { time: formatRange(job.makeup_start, job.makeup_end), room: job.room }
  }
  if (job.work === 'Chụp ảnh') {
    return { time: formatRange(job.shoot_start, job.shoot_end), room: job.room }
  }
  return { time: '', room: '' }
}

export async function listStaffJobs(user) {
  const rows = await listByStaffId(pool, user.id)
  const now = realNow()
  const pendingByBooking = new Map()

  for (const row of rows) {
    if (!pendingByBooking.has(row.booking_id)) {
      await expireStalePending(pool, row.booking_id, now)
      pendingByBooking.set(row.booking_id, await findPending(pool, row.booking_id, 'remaining', now))
    }
  }

  return rows.map((row) => {
    const { time, room } = formatJobSchedule(row)
    const { locked, lockReason } = evaluateJobLock(row, pendingByBooking.get(row.booking_id))
    return {
      id: row.id,
      bookingId: row.booking_id,
      staffName: row.staff_name,
      work: row.work,
      date: row.day,
      time,
      room,
      status: row.status,
      bookingStatus: row.booking_status,
      locked,
      lockReason,
    }
  })
}

export async function updateStaffJob(jobId, user, status) {
  return withTx(async (db) => {
    const job = await getJobWithContext(db, jobId, { forUpdate: true })
    if (!job) throw notFound('Không tìm thấy công việc.')
    if (job.staff_id !== user.id) {
      throw forbidden('Nhân viên không được phân công công việc này.')
    }

    const now = realNow()
    await expireStalePending(db, job.booking_id, now)
    const pendingRemaining = await findPending(db, job.booking_id, 'remaining', now)
    const { locked, lockReason } = evaluateJobLock(job, pendingRemaining, status)
    if (locked) throw conflict(lockReason)

    return updateStatus(db, jobId, status)
  })
}
