import { pool } from '../db/pool.js'
import { withTx, lockSchedule } from '../db/tx.js'
import { badRequest, conflict, forbidden, notFound } from '../http/errors.js'
import { packageTotal, splitTotal } from '../http/money.js'
import { formatRange, parseRange } from '../http/timeRange.js'
import { checkSlot, resolveStaff } from '../scheduling/engine.js'
import { checkOpeningHours } from '../scheduling/hours.js'
import { accessible as conversationById, hasBooking, latestProposal } from '../conversations/repo.js'
import { assertSlot, getPackage, validateDuration } from '../conversations/service.js'
import { getById, insert, list, setState, updateSchedule, updateFinalLink } from './repo.js'
import { toView } from './view.js'
import { restrictions } from './locks.js'
import { assertNoPendingPayment } from '../payments/service.js'
import { createForBooking as createJobs, syncSchedule, lockForBooking as lockJobs } from '../jobs/service.js'
import { createFor as createReminder, rebuildFor as rebuildReminders, cancelFor as cancelReminders } from '../reminders/service.js'

export async function accessible(db, id, viewer, options) {
  const row = await getById(db, id, options)
  if (!row) throw notFound('Không tìm thấy booking.')
  if (viewer.role === 'customer' && row.customer_id !== viewer.id) throw forbidden()
  return row
}
export async function listBookings(viewer, query) {
  const items = []
  for (const row of await list(pool, viewer, query)) items.push(await toView(pool, row, viewer))
  return items
}
export async function createBooking(viewer, body) {
  return withTx(async db => {
    await lockSchedule(db)
    const conversation = await conversationById(db, body.conversationId, viewer, { forUpdate: true })
    const proposal = await latestProposal(db, conversation.id)
    if (await hasBooking(db, conversation.id) || conversation.status !== 'Đã chốt lịch' || proposal?.status !== 'agreed') throw conflict('Chỉ tạo booking sau khi khách đồng ý đề xuất mới nhất và hội thoại chưa có booking.')
    if (conversation.customer_id !== body.customerId) throw badRequest('Khách không khớp hội thoại.', { customerId: 'Chọn đúng chủ hội thoại.' })
    const pkg = await getPackage(db, body.packageId)
    if (conversation.request?.packageId && conversation.request.packageId !== pkg.id) throw conflict('Gói dịch vụ không khớp yêu cầu đã tư vấn. Hãy gửi đề xuất mới.')
    const needsMakeup = Boolean(pkg.includes_makeup || conversation.request?.extras?.includes('Makeup'))
    const makeup = body.agreedMakeup ? parseRange(body.agreedMakeup) : null, shoot = parseRange(body.agreedShoot)
    validateDuration(pkg, makeup, shoot, needsMakeup)
    if (shoot.start !== proposal.shoot_start || shoot.end !== proposal.shoot_end || (makeup?.start ?? null) !== proposal.makeup_start
      || (makeup?.end ?? null) !== proposal.makeup_end || body.room !== proposal.room || conversation.day !== proposal.day) throw conflict('Lịch không khớp đề xuất khách đã đồng ý.')
    const makeupName = needsMakeup ? body.makeupArtist ?? proposal.makeup_artist : null
    const photoName = body.photographer ?? proposal.photographer
    if ((needsMakeup && makeupName !== proposal.makeup_artist) || photoName !== proposal.photographer) throw conflict('Nhân sự không khớp đề xuất khách đã đồng ý.')
    const makeupArtist = needsMakeup ? await resolveStaff(db, makeupName, 'makeup', 'makeupArtist') : null
    const photographer = await resolveStaff(db, photoName, 'photo', 'photographer')
    const editor = await resolveStaff(db, body.editor ?? photoName, 'edit', 'editor')
    let headcount = null
    if (pkg.pricing === 'per_person') {
      headcount = body.headcount
      if (!Number.isInteger(headcount) || headcount < pkg.min_headcount || headcount > pkg.max_headcount) throw badRequest('Số người không hợp lệ.', { headcount: `Nhập số nguyên ${pkg.min_headcount}–${pkg.max_headcount}.` })
    }
    assertSlot(await checkSlot(db, { date: proposal.day, makeup: body.agreedMakeup, shoot: body.agreedShoot, room: body.room, makeupArtist: makeupName, photographer: photoName }))
    assertSlot(await checkOpeningHours(db, proposal.day, [body.agreedMakeup, body.agreedShoot]))
    const booking = await insert(db, { conversation, proposal, pkg, headcount, makeupArtist, photographer, editor,
      totals: splitTotal(packageTotal(pkg, headcount)), extras: conversation.request?.extras ?? [] })
    return toView(db, booking, viewer)
  })
}


export async function changeBooking(id, viewer, body) {
  return withTx(async db => {
    await lockSchedule(db)
    let row = await accessible(db, id, viewer, { forUpdate: true })
    if (['Hoàn thành', 'Đã hủy'].includes(row.status)) throw conflict('Booking đã hoàn thành hoặc đã hủy nên không thể đổi hay hủy lịch.')
    const { rows: jobs } = await db.query('SELECT work,status FROM jobs WHERE booking_id=$1', [id])
    if (body.cancel) {
      await assertNoPendingPayment(db, id)
      row = await setState(db, id, { status: 'Đã hủy' })
      await cancelReminders(db, id)
      await lockJobs(db, id)
      return toView(db, row, viewer)
    }
    const next = { date: body.date ?? row.day,
      makeup: body.makeup === undefined ? formatRange(row.makeup_start, row.makeup_end) || null : body.makeup,
      shoot: body.shoot ?? formatRange(row.shoot_start, row.shoot_end), room: body.room ?? row.room }
    const scheduleChanged = next.date !== row.day || next.makeup !== (formatRange(row.makeup_start, row.makeup_end) || null)
      || next.shoot !== formatRange(row.shoot_start, row.shoot_end) || next.room !== row.room
    const linkChanged = body.finalFileLink !== undefined && body.finalFileLink !== row.final_file_link
    if (scheduleChanged) {
      await assertNoPendingPayment(db, id)
      const blocked = restrictions(row, jobs, null).rescheduleBlockedReason
      if (blocked) throw conflict(blocked)
      const pkg = await getPackage(db, row.package_id)
      validateDuration(pkg, next.makeup ? parseRange(next.makeup) : null, parseRange(next.shoot), Boolean(row.makeup_artist_id))
      const { rows: staff } = await db.query('SELECT id,name FROM users WHERE id=ANY($1::text[])', [[row.makeup_artist_id, row.photographer_id].filter(Boolean)])
      const names = new Map(staff.map(item => [item.id, item.name]))
      assertSlot(await checkSlot(db, { ...next, makeupArtist: names.get(row.makeup_artist_id), photographer: names.get(row.photographer_id), excludeBookingId: id }))
      assertSlot(await checkOpeningHours(db, next.date, [next.makeup, next.shoot]))
      row = await updateSchedule(db, id, { ...next, makeup: next.makeup ? parseRange(next.makeup) : null, shoot: parseRange(next.shoot) })
      if (row.status === 'Chờ cọc 30%' && row.payment_status === 'Đã nhận cọc, chờ đổi giờ') {
        row = await setState(db, id, { status: 'Đã đặt lịch', paymentStatus: 'Đã cọc 30%' })
        await createJobs(db, row)
        await createReminder(db, row)
      } else if (row.status === 'Đã đặt lịch') {
        await syncSchedule(db, row)
        await rebuildReminders(db, row)
      }
    }
    if (linkChanged) {
      const blocked = restrictions(row, jobs, null).finalLinkBlockedReason
      if (blocked) throw conflict(blocked)
      row = await updateFinalLink(db, id, body.finalFileLink)
    }
    return toView(db, row, viewer)
  })
}
