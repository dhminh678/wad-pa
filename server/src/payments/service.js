// payments.service (R3, R4, R8, TN §2.6, §5.2). Owner: Phúc.
import { randomBytes } from 'node:crypto'
import { getById as getBookingById, setState as setBookingState } from '../bookings/repo.js'
import { realNow } from '../clock.js'
import { config } from '../config.js'
import { lockSchedule, withTx } from '../db/tx.js'
import { saveSelectionInTx } from '../fulfilment/service.js'
import { conflict, forbidden, invalidSignature, notFound } from '../http/errors.js'
import { toGatewayAmount } from '../http/money.js'
import { formatRange } from '../http/timeRange.js'
import { createForBooking as createJobsForBooking } from '../jobs/service.js'
import { createFor as createReminderFor } from '../reminders/service.js'
import { checkSlot } from '../scheduling/engine.js'
import {
  createPayment,
  expireStalePending,
  findPending,
  getById as getPaymentById,
  markCompleted,
  markFailed,
  toStudioHHMM,
  toStudioIso,
} from './repo.js'
import { buildPaymentUrl, verifyReturnSignature } from './vnpay.js'

// Shared guard for Minh's reschedule/cancel (TN §5.2): throws 409 when an unexpired pending payment exists.
export async function assertNoPendingPayment(db, bookingId) {
  const now = realNow()
  await expireStalePending(db, bookingId, now)
  const pending = await findPending(db, bookingId, null, now)
  if (pending) {
    throw conflict(`Khách đang thanh toán đến ${toStudioHHMM(pending.expires_at)}.`)
  }
}

async function loadSlotStaffNames(db, booking) {
  const ids = [booking.makeup_artist_id, booking.photographer_id].filter(Boolean)
  if (!ids.length) return { makeupArtist: null, photographer: '' }
  const { rows } = await db.query('SELECT id, name FROM users WHERE id = ANY($1)', [ids])
  const byId = new Map(rows.map((row) => [row.id, row.name]))
  return {
    makeupArtist: booking.makeup_artist_id ? (byId.get(booking.makeup_artist_id) || null) : null,
    photographer: byId.get(booking.photographer_id) || '',
  }
}

export async function startDepositPayment(bookingId, user, { ipAddr = '127.0.0.1' } = {}) {
  return withTx(async (db) => {
    const booking = await getBookingById(db, bookingId, { forUpdate: true })
    if (!booking) throw notFound('Không tìm thấy booking.')
    if (booking.customer_id !== user.id) throw forbidden()
    if (booking.status === 'Đã hủy') throw conflict('Booking đã hủy nên không thể thanh toán.')
    if (booking.status !== 'Chờ cọc 30%') throw conflict('Booking không ở trạng thái Chờ cọc 30%.')
    if (booking.payment_status !== 'Chờ cọc') throw conflict('Đã nhận cọc cho booking này.')

    const now = realNow()
    await expireStalePending(db, bookingId, now)
    const pending = await findPending(db, bookingId, 'deposit', now)
    if (pending) {
      throw conflict(`Khách đang thanh toán đến ${toStudioHHMM(pending.expires_at)}.`)
    }

    const paymentId = `pay${randomBytes(6).toString('hex')}`
    const expiresAt = new Date(now.getTime() + config.paymentTtlMinutes * 60_000)

    try {
      await createPayment(db, {
        id: paymentId,
        bookingId,
        kind: 'deposit',
        amount: booking.deposit,
        createdAt: now,
        expiresAt,
      })
    } catch (error) {
      if (error?.code === '23505') {
        throw conflict('Đang có giao dịch cọc chờ thanh toán.')
      }
      throw error
    }

    const gatewayUrl = buildPaymentUrl({
      paymentId,
      bookingId,
      kind: 'deposit',
      amount: booking.deposit,
      createdAt: now,
      expiresAt,
      ipAddr,
    })

    return {
      paymentId,
      gatewayUrl,
      expiresAt: toStudioIso(expiresAt),
      amount: booking.deposit,
    }
  })
}

export async function startRemainingPayment(bookingId, user, { selectedPhotoIds, ipAddr = '127.0.0.1' } = {}) {
  return withTx(async (db) => {
    const booking = await getBookingById(db, bookingId, { forUpdate: true })
    if (!booking) throw notFound('Không tìm thấy booking.')
    if (booking.customer_id !== user.id) throw forbidden()

    if (selectedPhotoIds !== undefined) {
      await saveSelectionInTx(db, booking, selectedPhotoIds)
    }

    if (booking.status === 'Đã hủy') throw conflict('Booking đã hủy nên không thể thanh toán.')
    if (booking.status === 'Hoàn thành') throw conflict('Booking đã hoàn thành.')
    if (booking.payment_status === 'Đã thanh toán đủ' || booking.remaining_due <= 0) {
      throw conflict('Booking đã thanh toán đủ 100%.')
    }
    if (booking.status !== 'Đã đặt lịch' || booking.payment_status !== 'Đã cọc 30%') {
      throw conflict('Cần hoàn tất đặt cọc 30% trước khi thanh toán 70% còn lại.')
    }

    const { rows: [shootJob] } = await db.query(
      "SELECT status FROM jobs WHERE booking_id = $1 AND work = 'Chụp ảnh'",
      [bookingId],
    )
    if (!shootJob || shootJob.status !== 'Hoàn thành') {
      throw conflict('Chỉ được thanh toán 70% sau khi công việc chụp ảnh đã hoàn thành.')
    }

    const { rows: [selectionCount] } = await db.query(
      'SELECT count(*)::int AS cnt FROM booking_selection WHERE booking_id = $1',
      [bookingId],
    )
    if ((selectionCount?.cnt ?? 0) < 1) {
      throw conflict('Vui lòng chọn ít nhất 1 ảnh trước khi thanh toán 70% còn lại.')
    }

    const now = realNow()
    await expireStalePending(db, bookingId, now)
    const pending = await findPending(db, bookingId, 'remaining', now)
    if (pending) {
      throw conflict(`Khách đang thanh toán đến ${toStudioHHMM(pending.expires_at)}.`)
    }

    const paymentId = `pay${randomBytes(6).toString('hex')}`
    const expiresAt = new Date(now.getTime() + config.paymentTtlMinutes * 60_000)

    try {
      await createPayment(db, {
        id: paymentId,
        bookingId,
        kind: 'remaining',
        amount: booking.remaining_due,
        createdAt: now,
        expiresAt,
      })
    } catch (error) {
      if (error?.code === '23505') {
        throw conflict('Đang có giao dịch 70% chờ thanh toán.')
      }
      throw error
    }

    const gatewayUrl = buildPaymentUrl({
      paymentId,
      bookingId,
      kind: 'remaining',
      amount: booking.remaining_due,
      createdAt: now,
      expiresAt,
      ipAddr,
    })

    return {
      paymentId,
      gatewayUrl,
      expiresAt: toStudioIso(expiresAt),
      amount: booking.remaining_due,
    }
  })
}

export async function confirmPayment(bookingId, user, params) {
  const outcome = await withTx(async (db) => {
    const booking = await getBookingById(db, bookingId)
    if (!booking) throw notFound('Không tìm thấy booking.')
    if (booking.customer_id !== user.id) throw forbidden()

    if (!verifyReturnSignature(params)) {
      throw invalidSignature('Chữ ký thanh toán không hợp lệ.')
    }

    const txnRef = typeof params.vnp_TxnRef === 'string' ? params.vnp_TxnRef : String(params.vnp_TxnRef ?? '')
    if (!txnRef) throw invalidSignature('Thiếu mã giao dịch vnp_TxnRef.')

    const initialPayment = await getPaymentById(db, txnRef)
    if (!initialPayment || initialPayment.booking_id !== bookingId) {
      throw notFound('Không tìm thấy giao dịch thanh toán.')
    }
    if (Number(params.vnp_Amount) !== toGatewayAmount(initialPayment.amount)) {
      throw invalidSignature('Số tiền giao dịch không khớp.')
    }

    if (initialPayment.kind === 'deposit') {
      await lockSchedule(db)
    }

    const lockedBooking = await getBookingById(db, bookingId, { forUpdate: true })
    const payment = await getPaymentById(db, txnRef, { forUpdate: true })

    if (payment.status !== 'Chờ thanh toán') {
      return {
        body: {
          paymentId: payment.id,
          kind: payment.kind,
          result: payment.status === 'Đã thanh toán' ? 'success' : 'failure',
          alreadyProcessed: true,
          bookingStatus: lockedBooking.status,
          paymentStatus: lockedBooking.payment_status,
          remaining: lockedBooking.remaining_due,
        },
      }
    }

    const now = realNow()
    const isSuccess = String(params.vnp_ResponseCode) === '00'

    if (now.getTime() > new Date(payment.expires_at).getTime() || lockedBooking.status === 'Đã hủy') {
      await markFailed(db, payment.id, {
        receivedLate: isSuccess,
        receivedAt: isSuccess ? now : null,
        rawResult: params,
      })
      return {
        error: conflict(
          lockedBooking.status === 'Đã hủy'
            ? 'Booking đã hủy nên giao dịch không còn hiệu lực.'
            : 'Giao dịch đã hết hạn thanh toán.',
        ),
      }
    }

    if (!isSuccess) {
      await markFailed(db, payment.id, {
        receivedLate: false,
        receivedAt: null,
        rawResult: params,
      })
      return {
        body: {
          paymentId: payment.id,
          kind: payment.kind,
          result: 'failure',
          bookingStatus: lockedBooking.status,
          paymentStatus: lockedBooking.payment_status,
          remaining: lockedBooking.remaining_due,
        },
      }
    }

    if (payment.kind === 'deposit') {
      await markCompleted(db, payment.id, { receivedAt: now, rawResult: params })
      const { makeupArtist, photographer } = await loadSlotStaffNames(db, lockedBooking)
      const slotResult = await checkSlot(db, {
        date: lockedBooking.day,
        makeup: formatRange(lockedBooking.makeup_start, lockedBooking.makeup_end) || null,
        shoot: formatRange(lockedBooking.shoot_start, lockedBooking.shoot_end),
        room: lockedBooking.room,
        makeupArtist,
        photographer,
        excludeBookingId: lockedBooking.id,
      })

      if (!slotResult.ok) {
        await setBookingState(db, lockedBooking.id, { paymentStatus: 'Đã nhận cọc, chờ đổi giờ' })
        return {
          error: conflict(slotResult.reason || 'Đã nhận cọc nhưng lịch vừa bị trùng, studio sẽ liên hệ đổi giờ.'),
        }
      }

      const updated = await setBookingState(db, lockedBooking.id, {
        status: 'Đã đặt lịch',
        paymentStatus: 'Đã cọc 30%',
      })
      await createJobsForBooking(db, updated)
      await createReminderFor(db, updated)

      return {
        body: {
          paymentId: payment.id,
          kind: 'deposit',
          result: 'success',
          bookingStatus: updated.status,
          paymentStatus: updated.payment_status,
          remaining: updated.remaining_due,
        },
      }
    }

    await markCompleted(db, payment.id, { receivedAt: now, rawResult: params })
    const updated = await setBookingState(db, lockedBooking.id, { paymentStatus: 'Đã thanh toán đủ' })
    return {
      body: {
        paymentId: payment.id,
        kind: 'remaining',
        result: 'success',
        bookingStatus: updated.status,
        paymentStatus: updated.payment_status,
        remaining: 0,
      },
    }
  })

  if (outcome.error) throw outcome.error
  return outcome.body
}
