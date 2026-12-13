import { useState } from 'react'
import useWorkspaceRequest from '../workspace/useWorkspaceRequest.js'
import Field from '../workspace/Field.jsx'
import { FormMessages } from '../workspace/Feedback.jsx'
import { isTimeRange, normalizeTimeRange } from '../workspace/format.js'
import useSubmitForm from '../workspace/useSubmitForm.js'

export default function SchedulePanel({ conversation, onProposal, packages = [] }) {
  const request = useWorkspaceRequest()
  const [result, setResult] = useState(null)
  const [checking, setChecking] = useState(false)
  const [checkError, setCheckError] = useState('')
  const blocked = Boolean(conversation.bookingId || conversation.status === 'Hoàn thành')
  const form = useSubmitForm({
    initialValues: { date: conversation.proposal?.date || conversation.date || conversation.request?.preferredDate || '',
      makeup: conversation.proposal?.makeup || '', shoot: conversation.proposal?.shoot || '', room: conversation.proposal?.room || '',
      makeupArtist: conversation.proposal?.makeupArtist || '', photographer: conversation.proposal?.photographer || '', packageId: conversation.request?.packageId || '' },
    validate: values => {
      const errors = {}
      if (!values.date) errors.date = 'Chọn ngày.'
      if (values.makeup && !isTimeRange(values.makeup)) errors.makeup = 'Nhập HH:MM–HH:MM hợp lệ.'
      if (!isTimeRange(values.shoot)) errors.shoot = 'Nhập HH:MM–HH:MM hợp lệ.'
      if (!values.room.trim()) errors.room = 'Chọn phòng.'
      if (!values.photographer.trim()) errors.photographer = 'Nhập tên thợ chụp.'
      if (values.makeup && !values.makeupArtist.trim()) errors.makeupArtist = 'Nhập tên thợ makeup.'
      return errors
    },
    onSubmit: async values => {
      if (blocked) return { formError: 'Hội thoại đã có booking hoặc đã hoàn thành.' }
      const proposal = await request(`/api/conversations/${conversation.id}/proposal`, { method: 'POST', body: bodyFor(values) })
      onProposal(conversation.id, proposal, values.packageId)
      return { notice: 'Đã gửi đề xuất mới. Đề xuất cũ hết hiệu lực; chờ khách đồng ý lại.' }
    },
  })
  function bodyFor(values) {
    return { date: values.date, makeup: values.makeup ? normalizeTimeRange(values.makeup) : null,
      shoot: normalizeTimeRange(values.shoot), room: values.room.trim(),
      ...(values.makeup ? { makeupArtist: values.makeupArtist.trim() } : {}), photographer: values.photographer.trim(),
      ...(values.packageId ? { packageId: values.packageId } : {}) }
  }
  async function check() {
    setChecking(true); setCheckError(''); setResult(null)
    try { setResult(await request('/api/clash-check', { method: 'POST', body: bodyFor(form.values) })) }
    catch (error) { setCheckError(error.message) }
    finally { setChecking(false) }
  }
  const editable = { ...form, setValue: (name, value) => { setResult(null); form.setValue(name, value) } }
  return (
    <form className="gs-card gs-stack" onSubmit={form.handleSubmit} noValidate aria-labelledby="proposal-title">
      <h3 id="proposal-title">Kiểm tra lịch và đề xuất giờ cho khách</h3>
      <div className="form-grid">
        <Field id="proposal-date" name="date" label="Ngày chụp" form={editable} type="date" />
        <Field id="proposal-packageId" name="packageId" label="Gói tư vấn" form={editable} as="select"><option value="">Chọn gói nếu đã thống nhất</option>{packages.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</Field>
        <Field id="proposal-makeup" name="makeup" label="Giờ make-up" form={editable} help="Bỏ trống nếu không makeup; ví dụ 13:00–14:00." />
        <Field id="proposal-makeupArtist" name="makeupArtist" label="Thợ makeup" form={editable} />
        <Field id="proposal-shoot" name="shoot" label="Giờ chụp" form={editable} help="Ví dụ 14:00–16:00." />
        <Field id="proposal-photographer" name="photographer" label="Thợ chụp" form={editable} />
        <Field id="proposal-room" name="room" label="Phòng" form={editable} full />
      </div>
      <div className="ops-actions"><button className="gs-btn gs-btn--secondary ops-action" type="button" onClick={check} disabled={checking}>{checking ? 'Đang kiểm tra…' : 'Kiểm tra lịch'}</button>
        <button className="gs-btn gs-btn--primary ops-action" type="submit" disabled={blocked || form.submitting}>{form.submitting ? 'Đang gửi…' : 'Gửi đề xuất cho khách'}</button></div>
      {blocked && <p className="gs-help">Hội thoại đã có booking hoặc đã hoàn thành. Đổi lịch tại phần quản lý booking.</p>}
      {checkError && <p role="alert" className="login-form-error">{checkError}</p>}
      <FormMessages form={form} />
      <div aria-live="polite">{result && <div className={result.hasClash ? 'note note--conflict' : 'note'}><strong>{result.hasClash ? 'Có xung đột: ' : 'Lịch trống: '}</strong>{result.reason}</div>}</div>
      {Boolean(result?.suggestions?.length) && <ul className="res-list gs-list-reset">{result.suggestions.map(slot => <li className="res res--plan" key={`${slot.makeup}-${slot.shoot}-${slot.room}`}>
        <p>{slot.makeup ? `Make-up ${slot.makeup} với ${slot.makeupArtist} · ` : ''}Chụp {slot.shoot} với {slot.photographer} · {slot.room}</p>
        <button type="button" className="gs-btn gs-btn--secondary" onClick={() => {
          for (const key of ['makeup', 'shoot', 'room', 'makeupArtist', 'photographer']) form.setValue(key, slot[key] ?? '')
          setResult(null); document.getElementById('proposal-shoot')?.focus()
        }}>Dùng khung giờ này</button>
      </li>)}</ul>}
    </form>
  )
}
