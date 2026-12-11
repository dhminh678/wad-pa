import { useState } from 'react'
import useWorkspaceRequest from '../workspace/useWorkspaceRequest.js'
import { EmptyState } from '../AsyncStates.jsx'
import Field from '../workspace/Field.jsx'
import { FormMessages, ResourceStatus } from '../workspace/Feedback.jsx'
import { formatCurrency, formatDate } from '../workspace/format.js'
import useSubmitForm from '../workspace/useSubmitForm.js'

export default function BookingForm({ conversation, packages, booking, onCreated }) {
  const request = useWorkspaceRequest()
  const { proposal } = conversation
  const [createdId, setCreatedId] = useState('')
  const form = useSubmitForm({
    initialValues: { packageId: conversation.request?.packageId ?? '', headcount: String(conversation.request?.headcount ?? ''),
      makeupArtist: proposal?.makeupArtist ?? '', photographer: proposal?.photographer ?? '', editor: '' },
    validate: values => {
      const selected = packages.items.find(item => item.id === values.packageId)
      const errors = {}
      if (!selected) errors.packageId = 'Chọn gói dịch vụ.'
      if (selected?.pricing === 'per_person' && (!Number.isInteger(Number(values.headcount)) || Number(values.headcount) < (selected.minHeadcount ?? 1) || Number(values.headcount) > (selected.maxHeadcount ?? 60))) errors.headcount = 'Nhập số người nguyên trong giới hạn gói.'
      return errors
    },
    onSubmit: async values => {
      if (!conversation.canCreateBooking || booking || createdId) return { formError: conversation.createBookingBlockedReason || 'Hội thoại đã có booking.' }
      const selected = packages.items.find(item => item.id === values.packageId)
      const result = await request('/api/bookings', { method: 'POST', body: {
        conversationId: conversation.id, customerId: conversation.customerId, packageId: values.packageId,
        agreedMakeup: proposal?.makeup || null, agreedShoot: proposal?.shoot, room: proposal?.room,
        ...(selected.pricing === 'per_person' ? { headcount: Number(values.headcount) } : {}),
        ...(proposal?.makeup ? { makeupArtist: values.makeupArtist.trim() || proposal.makeupArtist } : {}),
        photographer: values.photographer.trim() || proposal?.photographer,
        ...(values.editor.trim() ? { editor: values.editor.trim() } : {}),
      } })
      setCreatedId(result.id); onCreated(result)
      return { notice: `Đã tạo booking ${result.id}. Lịch chỉ được giữ sau khi cọc thành công.` }
    },
  })
  if (packages.status !== 'success') return <ResourceStatus resource={packages} loadingLabel="Đang tải gói dịch vụ…" errorLabel="Chưa tải được gói dịch vụ." />
  if (!packages.items.length) return <EmptyState title="Chưa có gói dịch vụ">Cần có gói trong catalogue để tạo booking.</EmptyState>
  const selected = packages.items.find(item => item.id === form.values.packageId)
  const total = selected ? selected.price * (selected.pricing === 'per_person' ? Number(form.values.headcount) || 0 : 1) : 0
  const reason = createdId ? `Đã tạo booking ${createdId}.` : booking ? `Hội thoại đã có booking ${booking.id}.` : conversation.canCreateBooking ? '' : conversation.createBookingBlockedReason || 'Khách chưa đồng ý đề xuất mới nhất.'
  return (
    <form className="gs-card gs-stack" onSubmit={form.handleSubmit} noValidate>
      <dl className="details">
        <div><dt>Khách hàng</dt><dd>{conversation.customerName}</dd></div>
        <div><dt>Ngày chụp</dt><dd>{formatDate(proposal?.date || conversation.date)}</dd></div>
        <div><dt>Make-up</dt><dd>{proposal?.makeup || 'Không có'}</dd></div>
        <div><dt>Buổi chụp</dt><dd>{proposal?.shoot || 'Chưa đề xuất'}</dd></div>
        <div><dt>Phòng</dt><dd>{proposal?.room || 'Chưa đề xuất'}</dd></div>
      </dl>
      <Field id="booking-package" name="packageId" label="Gói dịch vụ" form={form} as="select">
        <option value="">Chọn gói</option>
        {packages.items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </Field>
      {selected?.pricing === 'per_person' && <Field id="booking-headcount" name="headcount" label="Số người" form={form} type="number" min={selected.minHeadcount ?? 1} max={selected.maxHeadcount ?? 60} step="1" />}
      <div className="form-grid">
        {proposal?.makeup && <Field id="booking-makeupArtist" name="makeupArtist" label="Thợ makeup đã tư vấn" form={form} help="Muốn đổi nhân sự, hãy gửi đề xuất mới và chờ khách đồng ý." />}
        <Field id="booking-photographer" name="photographer" label="Thợ chụp đã tư vấn" form={form} />
        <Field id="booking-editor" name="editor" label="Thợ chỉnh ảnh" form={form} help="Bỏ trống để giao thợ chụp." />
      </div>
      {selected && <dl className="price-box">
        <div><dt>Tổng giá dự kiến</dt><dd>{formatCurrency(total)}</dd></div>
        <div><dt>Cọc 30%</dt><dd>{formatCurrency(Math.round(total * 0.3))}</dd></div>
        <div><dt>Còn lại</dt><dd>{formatCurrency(total - Math.round(total * 0.3))}</dd></div>
      </dl>}
      <FormMessages form={form} />
      <button className="gs-btn gs-btn--primary gs-btn--block" type="submit" disabled={Boolean(reason) || form.submitting} aria-describedby={reason ? 'booking-blocked' : undefined}>{form.submitting ? 'Đang tạo…' : 'Tạo booking'}</button>
      {reason && <p className="gs-help" id="booking-blocked">{reason}</p>}
    </form>
  )
}
