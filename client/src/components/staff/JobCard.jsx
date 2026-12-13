import { ApiError } from '../../api/apiClient.js'
import { useAuth } from '../../auth/useAuth.js'
import Field from '../workspace/Field.jsx'
import { FormMessages, StatusBadge } from '../workspace/Feedback.jsx'
import { formatDate } from '../workspace/format.js'
import useSubmitForm from '../workspace/useSubmitForm.js'

/** The three closed job statuses accepted by PATCH /api/staff/jobs/:id. */
const UPDATABLE_STATUSES = ['Chưa bắt đầu', 'Đang làm', 'Hoàn thành']

/** G8 — one assigned job, lock status, and progress form. */
export default function JobCard({ job, onUpdated, onRefresh }) {
  const { request } = useAuth()
  const isCancelledBooking = job.bookingStatus === 'Đã hủy'
  const isLocked = Boolean(job.locked || isCancelledBooking)

  const form = useSubmitForm({
    initialValues: { status: UPDATABLE_STATUSES.includes(job.status) ? job.status : 'Chưa bắt đầu' },
    validate: ({ status }) => (status ? {} : { status: 'Chọn trạng thái mới.' }),
    onSubmit: async ({ status }) => {
      try {
        const saved = await request(`/api/staff/jobs/${job.id}`, { method: 'PATCH', body: { status } })
        onUpdated(saved)
        return { notice: `Đã cập nhật: ${saved.status}.` }
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          onRefresh?.()
        }
        throw error
      }
    },
  })

  return (
    <li className="gs-card gs-stack">
      <h3>{job.work} · {job.bookingId}</h3>
      <p className="status-row">
        <StatusBadge status={job.status} />
        {isCancelledBooking && <span className="badge badge--bad">Booking đã hủy</span>}
      </p>
      <dl className="details">
        <div><dt>Ngày</dt><dd>{formatDate(job.date)}</dd></div>
        <div><dt>Thời gian</dt><dd>{job.time || 'Không cố định khung giờ'}</dd></div>
        <div><dt>Địa điểm</dt><dd>{job.room || 'Tại studio / online'}</dd></div>
      </dl>
      {isLocked && (
        <p className="gs-help" role="note">
          <strong>Đã khóa cập nhật:</strong> {job.lockReason || 'Booking hiện không cho phép đổi trạng thái.'}
        </p>
      )}
      <form className="gs-stack ops-subform" onSubmit={form.handleSubmit} noValidate>
        <Field
          id={`status-${job.id}`}
          name="status"
          label="Tiến độ công việc"
          form={form}
          as="select"
          disabled={isLocked || form.submitting}
        >
          <option value="">Chọn trạng thái</option>
          {UPDATABLE_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </Field>
        <FormMessages form={form} />
        <button className="gs-btn gs-btn--primary ops-action" type="submit" disabled={isLocked || form.submitting}>
          {form.submitting ? 'Đang cập nhật…' : 'Cập nhật tiến độ'}
        </button>
      </form>
    </li>
  )
}
