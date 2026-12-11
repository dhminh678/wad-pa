import { toStudioHHMM } from '../payments/repo.js'
export function restrictions(booking, jobs, pending) {
  const closed = ['Hoàn thành', 'Đã hủy'].includes(booking.status)
  const photoStatus = jobs.find(item => item.work === 'Chụp ảnh')?.status ?? null
  const editStatus = jobs.find(item => item.work === 'Chỉnh ảnh')?.status ?? null
  const closedReason = 'Booking đã hoàn thành hoặc đã hủy nên không thể đổi hay hủy lịch.'
  const paymentReason = pending ? `Khách đang thanh toán đến ${toStudioHHMM(pending.expires_at)}.` : ''
  return { photoStatus, editStatus,
    rescheduleBlockedReason: closed ? closedReason : paymentReason || (['Đang làm', 'Hoàn thành'].includes(photoStatus) ? 'Buổi chụp đã bắt đầu hoặc hoàn thành nên không thể đổi lịch.' : ''),
    cancelBlockedReason: closed ? closedReason : paymentReason,
    finalLinkBlockedReason: closed ? closedReason : booking.payment_status !== 'Đã thanh toán đủ' ? 'Khách chưa thanh toán đủ 100%.'
      : editStatus !== 'Hoàn thành' ? 'Việc chỉnh ảnh chưa hoàn thành.' : '',
  }
}
