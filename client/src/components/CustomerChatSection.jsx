import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { EmptyState } from './AsyncStates.jsx'
import Field from './workspace/Field.jsx'
import { FormMessages, ResourceStatus, StatusBadge } from './workspace/Feedback.jsx'
import { formatDate } from './workspace/format.js'
import useApiList from './workspace/useApiList.js'
import useSubmitForm from './workspace/useSubmitForm.js'
import useWorkspaceRequest from './workspace/useWorkspaceRequest.js'
import '../styles/customerFlow.css'

const proposalLabels = { pending: 'Đang chờ bạn phản hồi', agreed: 'Bạn đã đồng ý', declined: 'Bạn đã từ chối', superseded: 'Đã được thay bằng đề xuất mới' }

function supersededNotice({ date, shoot }) {
  const schedule = [shoot ? `chụp ${shoot}` : '', date ? `ngày ${formatDate(date)}` : ''].filter(Boolean).join(' ')
  return `Đề xuất ${schedule || 'trước'} đã được thay bằng đề xuất mới.`
}

function CustomerConversation({ defaultConversationId, selectedPackageName, packages, extras }) {
  const request = useWorkspaceRequest()
  const threads = useApiList('/api/conversations')
  const [target, setTarget] = useState(defaultConversationId)
  const [refreshError, setRefreshError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const conversation = target === 'current'
    ? threads.items.find(item => !item.bookingId && item.status !== 'Hoàn thành') || threads.items.find(item => item.status !== 'Hoàn thành')
    : threads.items.find(item => item.id === target)
  const [replyBusy, setReplyBusy] = useState(false)
  const [replyError, setReplyError] = useState('')
  const [replyNotice, setReplyNotice] = useState('')
  const [extraNames, setExtraNames] = useState([])
  const initialPackage = packages.find(item => item.name === selectedPackageName)
  const messageForm = useSubmitForm({
    initialValues: { text: '' },
    validate: values => !values.text.trim() || values.text.trim().length > 2000 ? { text: 'Nhập tin nhắn từ 1 đến 2000 ký tự.' } : {},
    onSubmit: async values => {
      const created = await request(`/api/conversations/${conversation?.id ?? target}/messages`, { method: 'POST', body: { text: values.text.trim() } })
      setTarget(created.conversationId)
      await threads.refresh()
      return { reset: { text: '' }, notice: 'Đã gửi tin nhắn đến studio.' }
    },
  })
  const bookingForm = useSubmitForm({
    initialValues: { shootType: selectedPackageName || 'Tốt nghiệp cá nhân', packageId: initialPackage?.id || '', preferredDate: '2026-10-24', preferredTime: '09:00', headcount: '' },
    validate: values => {
      const errors = {}
      if (!values.shootType.trim()) errors.shootType = 'Chọn loại buổi chụp.'
      if (!values.preferredDate) errors.preferredDate = 'Chọn ngày mong muốn.'
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.preferredTime)) errors.preferredTime = 'Nhập giờ HH:MM.'
      if (packages.find(item => item.id === values.packageId)?.pricing === 'per_person' && (!Number.isInteger(Number(values.headcount)) || Number(values.headcount) < 1 || Number(values.headcount) > 60)) errors.headcount = 'Nhập số người từ 1 đến 60.'
      return errors
    },
    onSubmit: async values => {
      const pkg = packages.find(item => item.id === values.packageId)
      const result = await request(`/api/conversations/${conversation?.id ?? target}/request`, { method: 'POST', body: {
        shootType: values.shootType.trim(), preferredDate: values.preferredDate, preferredTime: values.preferredTime,
        extras: extraNames, ...(values.packageId ? { packageId: values.packageId } : {}),
        ...(pkg?.pricing === 'per_person' ? { headcount: Number(values.headcount) } : {}),
      } })
      setTarget(result.conversationId)
      await threads.refresh()
      setReplyNotice(''); setReplyError('')
      return { notice: 'Đã gửi yêu cầu. Studio sẽ tư vấn và đề xuất lịch phù hợp.' }
    },
  })
  async function refresh() {
    setRefreshing(true); setRefreshError('')
    try { await threads.refresh() }
    catch (error) { setRefreshError(error.message) }
    finally { setRefreshing(false) }
  }
  async function respond(decision) {
    if (replyBusy || conversation?.proposal?.status !== 'pending') return
    setReplyBusy(true); setReplyError(''); setReplyNotice('')
    try {
      await request(`/api/conversations/${conversation.id}/agree`, { method: 'POST', body: { proposalId: conversation.proposal.proposalId, decision } })
      await threads.refresh()
      setReplyNotice(decision === 'agree' ? 'Đã đồng ý. Lịch chỉ được giữ sau khi studio tạo booking và cọc thành công.' : 'Đã từ chối. Studio sẽ tư vấn khung giờ khác.')
    } catch (error) { setReplyError(error.message) }
    finally { setReplyBusy(false) }
  }
  if (threads.status !== 'success') return <ResourceStatus resource={threads} loadingLabel="Đang tải cuộc trò chuyện…" errorLabel="Không tải được cuộc trò chuyện với studio." />
  const active = conversation?.proposal
  const selected = packages.find(item => item.id === bookingForm.values.packageId)
  return <div className="gs-stack">
    <div className="field"><label className="gs-label" htmlFor="customer-thread">Hội thoại</label><select className="gs-select" id="customer-thread" value={target} onChange={event => { setTarget(event.target.value); setReplyError(''); setReplyNotice('') }}>
      <option value="current">Tư vấn gần nhất / mở hội thoại mới</option>{threads.items.map(item => <option key={item.id} value={item.id}>{item.id} — {item.status}</option>)}
    </select></div>
    <div className="customer-chat-layout">
      <div className="gs-card chat">
        <div className="chat__head"><strong>GradStudio</strong><StatusBadge status={conversation?.status || 'Chưa trả lời'} /><button className="gs-btn gs-btn--ghost" type="button" onClick={refresh} disabled={refreshing}>{refreshing ? 'Đang cập nhật…' : 'Cập nhật tin nhắn'}</button></div>
        {refreshError && <p role="alert" className="chat-feedback-error">{refreshError}</p>}
        {conversation?.messages?.length ? <ol className="msg-list gs-list-reset" aria-label="Cuộc trò chuyện với studio">{conversation.messages.map(message => <li key={message.id} className={`msg ${message.sender === 'customer' ? 'msg--self' : 'msg--other'}`}><span className="meta">{message.sender === 'customer' ? 'Bạn' : 'GradStudio'}</span><p className="msg__bubble">{message.text}</p></li>)}</ol> : <EmptyState title="Chưa có tin nhắn" headingLevel={3}>Gửi câu hỏi đầu tiên để studio tư vấn.</EmptyState>}
        {active && <section className="chat-proposal-card" aria-labelledby="proposal-preview-title"><h3 id="proposal-preview-title">Đề xuất khung giờ từ studio</h3><p>{proposalLabels[active.status]}</p><p>{active.date} · {active.makeup ? `Make-up ${active.makeup} với ${active.makeupArtist} · ` : ''}Chụp {active.shoot} với {active.photographer} · {active.room}</p>
          <div className="chat-proposal-actions"><button type="button" className="gs-btn gs-btn--primary" disabled={replyBusy || active.status !== 'pending'} onClick={() => respond('agree')}>Đồng ý khung giờ này</button><button type="button" className="gs-btn gs-btn--secondary" disabled={replyBusy || active.status !== 'pending'} onClick={() => respond('decline')}>Từ chối, chọn giờ khác</button></div>
        </section>}
        {(conversation?.proposals ?? []).filter(item => item.status === 'superseded').map(item => <p className="gs-help" key={item.proposalId}>{supersededNotice(item)}</p>)}
        {replyError && <p role="alert" className="chat-feedback-error">{replyError}</p>}{replyNotice && <p role="status" className="chat-feedback-ok">{replyNotice}</p>}
        <form className="composer" onSubmit={messageForm.handleSubmit} noValidate><Field id="customer-chat-message" name="text" label="Tin nhắn tư vấn" form={messageForm} maxLength={2000} /><FormMessages form={messageForm} /><button className="gs-btn gs-btn--primary" type="submit" disabled={messageForm.submitting}>{messageForm.submitting ? 'Đang gửi…' : 'Gửi'}</button></form>
      </div>
      <form className="gs-card chat-request-card gs-stack" onSubmit={bookingForm.handleSubmit} noValidate aria-labelledby="booking-request-title"><h3 id="booking-request-title">Gửi yêu cầu kiểm tra lịch chụp</h3>
        <Field id="request-shootType" name="shootType" label="Loại buổi chụp" form={bookingForm} />
        <Field id="request-packageId" name="packageId" label="Gói quan tâm" form={bookingForm} as="select"><option value="">Nhờ studio tư vấn gói</option>{packages.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</Field>
        {selected?.pricing === 'per_person' && <Field id="request-headcount" name="headcount" label="Số người" form={bookingForm} type="number" min="1" max="60" step="1" />}
        <Field id="request-preferredDate" name="preferredDate" label="Ngày mong muốn" form={bookingForm} type="date" />
        <Field id="request-preferredTime" name="preferredTime" label="Giờ bắt đầu mong muốn" form={bookingForm} type="time" help="Đây là giờ mong muốn; studio sẽ kiểm tra và tư vấn giờ phù hợp." />
        <fieldset><legend>Dịch vụ thêm</legend>{extras.map(extra => <label key={extra.id} className="gs-label"><input type="checkbox" checked={extraNames.includes(extra.name)} onChange={event => setExtraNames(values => event.target.checked ? [...values, extra.name] : values.filter(name => name !== extra.name))} /> {extra.name}</label>)}</fieldset>
        <FormMessages form={bookingForm} /><button className="gs-btn gs-btn--primary" type="submit" disabled={bookingForm.submitting}>{bookingForm.submitting ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
      </form>
    </div>
  </div>
}
export default function CustomerChatSection({ defaultConversationId = 'current', selectedPackageName = '', packages = [], extras = [] }) {
  const { user } = useAuth()
  if (user?.role !== 'customer') return <div className="chat-auth-banner"><p>Đăng nhập tài khoản Khách hàng để gửi câu hỏi và yêu cầu đặt lịch.</p><Link className="gs-btn gs-btn--secondary" to="/login">Đăng nhập tài khoản Khách hàng</Link></div>
  return <CustomerConversation key={`${user.id}:${selectedPackageName}`} defaultConversationId={defaultConversationId} selectedPackageName={selectedPackageName} packages={packages} extras={extras} />
}
