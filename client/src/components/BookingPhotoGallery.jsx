import { useRef, useState } from 'react'
import { ApiError, describeApiError } from '../api/apiClient.js'
import { CUSTOMER_API_ENDPOINTS } from '../api/customerEndpoints.js'
import { useAuth } from '../auth/useAuth.js'
import AuthImage from './AuthImage.jsx'
import { EmptyState } from './AsyncStates.jsx'
import '../styles/customerFlow.css'

function formatCurrency(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0đ'
  return `${new Intl.NumberFormat('vi-VN').format(value)}đ`
}

function formatExpiryTime(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(parsed)
}

export default function BookingPhotoGallery({
  bookingId = '',
  bookingStatus = 'Chờ cọc 30%',
  isCancelled = false,
  canAct = false,
  previewPhotos = [],
  selectedPhotoIds = [],
  maxEditedPhotos = 0,
  remainingAmount = 0,
  paymentStatus = 'Chờ cọc',
  pendingPayment = null,
  finalFileLink = '',
  onBookingUpdated,
  onRefreshBooking,
}) {
  const { request } = useAuth()

  const safePreviewPhotos = Array.isArray(previewPhotos) ? previewPhotos : []
  const validPhotoIds = new Set(safePreviewPhotos.map((photo) => photo?.id).filter(Boolean))
  const normalizedPropIds = (Array.isArray(selectedPhotoIds) ? selectedPhotoIds : [])
    .filter((id) => validPhotoIds.has(id))
  const propSelectionKey = normalizedPropIds.join('\u0000')

  const [selectedIds, setSelectedIds] = useState(() => normalizedPropIds)
  const [prevPropSelectionKey, setPrevPropSelectionKey] = useState(propSelectionKey)
  const [savingSelection, setSavingSelection] = useState(false)
  const [selectionError, setSelectionError] = useState('')
  const [selectionNotice, setSelectionNotice] = useState('')
  const [remainingSubmitting, setRemainingSubmitting] = useState(false)
  const [remainingError, setRemainingError] = useState('')
  const [receiving, setReceiving] = useState(false)
  const [receiveError, setReceiveError] = useState('')
  const [receiveNotice, setReceiveNotice] = useState('')

  const selectionSubmitRef = useRef(false)
  const remainingSubmitRef = useRef(false)
  const receivingRef = useRef(false)

  if (propSelectionKey !== prevPropSelectionKey) {
    setPrevPropSelectionKey(propSelectionKey)
    setSelectedIds(normalizedPropIds)
  }

  const effectiveSelectedIds = selectedIds.filter((id) => validPhotoIds.has(id))
  const selectedCount = effectiveSelectedIds.length
  const reachedLimit = selectedCount >= maxEditedPhotos

  const isCompleted = !isCancelled && bookingStatus === 'Hoàn thành'
  const isFullyPaid = !isCancelled && remainingAmount === 0 && paymentStatus === 'Đã thanh toán đủ'
  const isDepositPaid = !isCancelled && (paymentStatus === 'Đã cọc 30%' || isFullyPaid)
  const canPayRemaining = canAct && !isCancelled && !isCompleted && paymentStatus === 'Đã cọc 30%' && remainingAmount > 0
  const canEditSelection = canPayRemaining && !remainingSubmitting && !savingSelection
  const pendingRemainingPayment = pendingPayment?.kind === 'remaining' && pendingPayment.gatewayUrl
    ? pendingPayment
    : null

  const trimmedFinalLink = typeof finalFileLink === 'string' ? finalFileLink.trim() : ''
  const hasFinalFileLink = Boolean(trimmedFinalLink)
  const safeFinalFileLink = /^https?:\/\/\S+$/i.test(trimmedFinalLink) ? trimmedFinalLink : ''
  const canReceivePhotos = canAct && !isCancelled && !isCompleted && isFullyPaid && hasFinalFileLink

  function handleTogglePhoto(photoId) {
    if (!canEditSelection) return
    setRemainingError('')
    setSelectionError('')
    setSelectionNotice('')
    setSelectedIds((current) => {
      const validCurrent = current.filter((id) => validPhotoIds.has(id))
      if (validCurrent.includes(photoId)) {
        return validCurrent.filter((item) => item !== photoId)
      }
      if (validCurrent.length >= maxEditedPhotos) {
        return validCurrent
      }
      return [...validCurrent, photoId]
    })
  }

  function handleClearSelection() {
    if (!canEditSelection) return
    setRemainingError('')
    setSelectionError('')
    setSelectionNotice('')
    setSelectedIds([])
  }

  async function handleSaveSelection() {
    if (!bookingId || !canEditSelection || selectionSubmitRef.current) return

    setSelectionError('')
    setSelectionNotice('')
    setRemainingError('')
    if (effectiveSelectedIds.length < 1) {
      setSelectionError(
        safePreviewPhotos.length
          ? `Vui lòng chọn ít nhất 1 ảnh preview (tối đa ${maxEditedPhotos} ảnh) trước khi lưu.`
          : 'Chưa có ảnh preview trong thư viện để lưu lựa chọn.',
      )
      return
    }
    if (effectiveSelectedIds.length > maxEditedPhotos) {
      setSelectionError(`Chỉ được chọn tối đa ${maxEditedPhotos} ảnh chỉnh sửa theo gói.`)
      return
    }

    selectionSubmitRef.current = true
    setSavingSelection(true)

    try {
      const updatedBooking = await request(CUSTOMER_API_ENDPOINTS.savePhotoSelection(bookingId), {
        method: 'PUT',
        body: { selectedPhotoIds: effectiveSelectedIds },
      })
      onBookingUpdated?.(updatedBooking)
      setSelectionNotice(`Đã lưu ${effectiveSelectedIds.length} ảnh đã chọn.`)
    } catch (error) {
      setSelectionError(describeApiError(error, 'Không thể lưu danh sách ảnh đã chọn.'))
      if (error instanceof ApiError && error.status === 409) {
        onRefreshBooking?.()
      }
    } finally {
      selectionSubmitRef.current = false
      setSavingSelection(false)
    }
  }

  async function handleStartRemainingPayment() {
    if (!bookingId || !canPayRemaining || remainingSubmitRef.current) return

    setRemainingError('')
    setSelectionError('')
    if (effectiveSelectedIds.length < 1) {
      setRemainingError(
        safePreviewPhotos.length
          ? `Vui lòng chọn ít nhất 1 ảnh preview (tối đa ${maxEditedPhotos} ảnh) trước khi thanh toán 70% còn lại.`
          : 'Chưa có ảnh preview trong thư viện để chọn cho bước thanh toán 70% còn lại.',
      )
      return
    }
    if (effectiveSelectedIds.length > maxEditedPhotos) {
      setRemainingError(`Chỉ được chọn tối đa ${maxEditedPhotos} ảnh chỉnh sửa theo gói.`)
      return
    }

    remainingSubmitRef.current = true
    setRemainingSubmitting(true)

    try {
      const session = await request(CUSTOMER_API_ENDPOINTS.startRemainingPayment(bookingId), {
        method: 'POST',
        body: {
          selectedPhotoIds: effectiveSelectedIds,
        },
      })

      if (!session?.gatewayUrl || !session?.paymentId) {
        throw new Error('Phản hồi khởi tạo thanh toán 70% không có đường dẫn cổng thanh toán.')
      }

      window.location.assign(session.gatewayUrl)
    } catch (error) {
      setRemainingError(describeApiError(error, 'Không thể khởi tạo phiên thanh toán 70% còn lại.'))
      if (error instanceof ApiError && error.status === 409) {
        onRefreshBooking?.()
      }
    } finally {
      remainingSubmitRef.current = false
      setRemainingSubmitting(false)
    }
  }

  async function handleReceiveFinalPhotos() {
    if (!bookingId || !canReceivePhotos || receivingRef.current) return

    setReceiveError('')
    setReceiveNotice('')
    receivingRef.current = true
    setReceiving(true)

    try {
      const updatedBooking = await request(CUSTOMER_API_ENDPOINTS.receiveFinalPhotos(bookingId), {
        method: 'POST',
      })
      onBookingUpdated?.(updatedBooking)
      setReceiveNotice('Đã xác nhận nhận ảnh hoàn thiện. Booking và hội thoại đã chuyển sang trạng thái Hoàn thành.')
    } catch (error) {
      setReceiveError(describeApiError(error, 'Chưa thể hoàn tất thao tác nhận ảnh. Vui lòng thử lại.'))
      if (error instanceof ApiError && error.status === 409) {
        onRefreshBooking?.()
      }
    } finally {
      receivingRef.current = false
      setReceiving(false)
    }
  }

  const toolbarBadge = isCancelled
    ? { className: 'badge badge--bad', symbol: '✕', text: 'Booking đã hủy' }
    : isCompleted
      ? { className: 'badge badge--ok', symbol: '✓', text: 'Đã nhận ảnh hoàn thiện' }
      : isFullyPaid && hasFinalFileLink
        ? { className: 'badge badge--ok', symbol: '✓', text: 'Đủ điều kiện nhận ảnh hoàn thiện' }
        : isFullyPaid
          ? { className: 'badge badge--wait', symbol: '◷', text: 'Đã thanh toán đủ · Chờ studio gửi link ảnh' }
          : isDepositPaid
            ? { className: 'badge badge--wait', symbol: '◷', text: 'Chờ chọn ảnh & thanh toán 70% còn lại' }
            : { className: 'badge badge--wait', symbol: '◷', text: 'Chờ xác nhận cọc 30%' }

  return (
    <section className="gallery-section" aria-labelledby="gallery-title">
      <div>
        <h2 id="gallery-title">Thư viện ảnh preview &amp; nhận file hoàn thiện</h2>
        <p className="muted">
          Xem ảnh preview do nhân sự tải lên, chọn tối đa {maxEditedPhotos} ảnh cần chỉnh sửa theo gói, thanh toán 70% còn lại và nhận link file hoàn thiện.
        </p>
      </div>

      <div className="gallery-toolbar" role="status" aria-live="polite">
        <div className="gallery-toolbar__meta">
          <p>
            Đã chọn: <strong>{selectedCount} / {maxEditedPhotos}</strong> ảnh chỉnh theo gói
          </p>
          {canEditSelection && selectedCount > 0 && (
            <button
              className="gs-btn gs-btn--ghost"
              type="button"
              onClick={handleClearSelection}
            >
              Bỏ chọn tất cả
            </button>
          )}
        </div>
        <span className={toolbarBadge.className}>
          <span aria-hidden="true">{toolbarBadge.symbol}</span>
          {' '}
          {toolbarBadge.text}
        </span>
      </div>

      {reachedLimit && canEditSelection && (
        <p className="gs-help" role="status">
          Bạn đã chọn đủ tối đa {maxEditedPhotos} ảnh chỉnh sửa theo gói. Bỏ chọn bớt ảnh nếu muốn thay đổi lựa chọn.
        </p>
      )}

      <div className="gallery-layout">
        {/* Lưới ảnh preview */}
        <div>
          {safePreviewPhotos.length ? (
            <div className="preview-gallery-grid">
              {safePreviewPhotos.map((photo) => {
                const isSelected = effectiveSelectedIds.includes(photo.id)
                const disableSelect = !canEditSelection || (!isSelected && reachedLimit)
                const checkboxId = `select-preview-${photo.id}`

                return (
                  <article
                    key={photo.id}
                    className={`preview-photo-card${isSelected ? ' preview-photo-card--selected' : ''}`}
                  >
                    <figure className="preview-photo-card__media">
                      <AuthImage
                        className="preview-photo-card__image"
                        src={photo.url || '/assets/images/TotNghiep.jpg'}
                        alt={photo.alt || photo.title || `Ảnh preview ${photo.id}`}
                        loading="lazy"
                      />
                    </figure>
                    <div className="preview-photo-card__body">
                      <div className="preview-photo-card__head">
                        <h3>{photo.title || `Ảnh preview ${photo.id}`}</h3>
                        <span className={`badge ${isSelected ? 'badge--ok' : 'badge--wait'}`}>
                          <span aria-hidden="true">{isSelected ? '✓' : '○'}</span>
                          {' '}
                          {isSelected ? 'Đã chọn' : 'Chưa chọn'}
                        </span>
                      </div>
                      <p className="meta">Mã ảnh: <code>{photo.id}</code></p>
                      <label
                        className={`checkbox-pill${disableSelect ? ' checkbox-pill--disabled' : ''}`}
                        htmlFor={checkboxId}
                      >
                        <input
                          id={checkboxId}
                          type="checkbox"
                          checked={isSelected}
                          disabled={disableSelect}
                          onChange={() => handleTogglePhoto(photo.id)}
                        />
                        <span>{isSelected ? 'Bỏ chọn ảnh này' : 'Chọn ảnh để chỉnh sửa'}</span>
                      </label>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <EmptyState title="Chưa có ảnh preview" headingLevel={3}>
              Nhân sự chụp ảnh sẽ tải ảnh preview của {bookingId ? `booking ${bookingId}` : 'booking này'} lên sau buổi chụp (bước G8).
            </EmptyState>
          )}
        </div>

        {/* Cột thanh toán 70% còn lại & Nhận ảnh hoàn thiện */}
        <div className="gs-card gs-stack">
          <h3>Thanh toán 70% còn lại &amp; Nhận ảnh</h3>
          <div className="price-box">
            <p className="price-row">
              <span>Số ảnh đang chọn</span>
              <strong>{selectedCount} / {maxEditedPhotos} ảnh</strong>
            </p>
            <p className="price-row price-row--due">
              <span>Còn lại 70%</span>
              <strong>{formatCurrency(remainingAmount)}</strong>
            </p>
            <p className="price-row">
              <span>Trạng thái thanh toán</span>
              <strong>{paymentStatus}</strong>
            </p>
            <p className="price-row">
              <span>Link file hoàn thiện</span>
              <strong>{hasFinalFileLink ? 'Đã có link từ studio' : 'Chưa cập nhật'}</strong>
            </p>
          </div>

          {isCancelled ? (
            <div className="chat-feedback-error" role="alert">
              Booking <strong>{bookingId}</strong> đã bị studio hủy. Không thể thanh toán phần còn lại hoặc nhận ảnh hoàn thiện.
            </div>
          ) : isFullyPaid ? (
            <div className="chat-feedback-ok" role="status">
              Đã thanh toán đủ 100% chi phí gói chụp (còn lại 0đ).
              {selectedCount > 0 ? ` Đã chốt ${selectedCount} ảnh chỉnh sửa theo lựa chọn của bạn.` : ''}
            </div>
          ) : (
            <>
              {selectionError && (
                <div className="chat-feedback-error" role="alert">
                  {selectionError}
                </div>
              )}

              {selectionNotice && (
                <div className="chat-feedback-ok" role="status">
                  {selectionNotice}
                </div>
              )}

              <button
                className="gs-btn gs-btn--secondary gs-btn--block"
                type="button"
                disabled={!canEditSelection || savingSelection}
                onClick={handleSaveSelection}
              >
                {savingSelection ? 'Đang lưu danh sách ảnh…' : 'Lưu danh sách ảnh đã chọn'}
              </button>

              {remainingError && (
                <div className="chat-feedback-error" role="alert">
                  {remainingError}
                </div>
              )}

              {pendingRemainingPayment ? (
                <>
                  <p className="gs-help" id="pending-remaining-help">
                    Giao dịch 70% đang chờ thanh toán đến{' '}
                    <strong>{formatExpiryTime(pendingRemainingPayment.expiresAt)}</strong>.
                  </p>
                  <button
                    className="gs-btn gs-btn--primary gs-btn--block"
                    type="button"
                    disabled={!canAct}
                    aria-describedby="pending-remaining-help"
                    onClick={() => window.location.assign(pendingRemainingPayment.gatewayUrl)}
                  >
                    {`Tiếp tục giao dịch 70% đang chờ (${formatCurrency(pendingRemainingPayment.amount ?? remainingAmount)})`}
                  </button>
                </>
              ) : (
                <button
                  className="gs-btn gs-btn--primary gs-btn--block"
                  type="button"
                  disabled={!canPayRemaining || remainingSubmitting}
                  aria-describedby="remaining-pay-note"
                  onClick={handleStartRemainingPayment}
                >
                  {remainingSubmitting
                    ? 'Đang chuyển tới cổng VNPay…'
                    : `Thanh toán 70% còn lại (${formatCurrency(remainingAmount)})`}
                </button>
              )}

              <p className="note" id="remaining-pay-note">
                {!canAct
                  ? 'Chỉ tài khoản Khách hàng sở hữu booking mới có quyền chọn ảnh và thực hiện thanh toán.'
                  : !isDepositPaid
                    ? 'Cần hoàn tất thanh toán cọc 30% trước khi chọn ảnh và thanh toán 70% còn lại.'
                    : `Chọn từ 1 đến tối đa ${maxEditedPhotos} ảnh preview, có thể lưu nhiều lần trước khi thanh toán 70% qua VNPay sandbox.`}
              </p>
            </>
          )}

          {!isCancelled && (
            <div className="gs-stack g9-receive-box">
              <h4>Nhận ảnh hoàn thiện</h4>

              {isCompleted ? (
                <div className="chat-feedback-ok gs-stack" role="status">
                  <p>
                    <strong>{receiveNotice || 'Đã nhận ảnh hoàn thiện — Booking đã chuyển sang trạng thái Hoàn thành.'}</strong>
                  </p>
                  {safeFinalFileLink ? (
                    <>
                      <a
                        className="gs-btn gs-btn--primary gs-btn--block"
                        href={safeFinalFileLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Mở link file ảnh hoàn thiện
                      </a>
                      <p className="meta">
                        Đường dẫn nhận file:{' '}
                        <code className="final-link-code">{safeFinalFileLink}</code>
                      </p>
                    </>
                  ) : hasFinalFileLink ? (
                    <p className="meta">
                      Link từ studio: <code className="final-link-code">{trimmedFinalLink}</code>
                    </p>
                  ) : null}
                </div>
              ) : (
                <>
                  <ul className="g9-requirements gs-list-reset">
                    <li className="g9-requirements__item">
                      <span>1. Thanh toán đủ 100%</span>
                      <span className={`badge ${isFullyPaid ? 'badge--ok' : 'badge--wait'}`}>
                        <span aria-hidden="true">{isFullyPaid ? '✓' : '◷'}</span>
                        {' '}
                        {isFullyPaid ? 'Đã đạt' : 'Chưa đạt'}
                      </span>
                    </li>
                    <li className="g9-requirements__item">
                      <span>2. Link file hoàn thiện từ studio</span>
                      <span className={`badge ${hasFinalFileLink ? 'badge--ok' : 'badge--wait'}`}>
                        <span aria-hidden="true">{hasFinalFileLink ? '✓' : '◷'}</span>
                        {' '}
                        {hasFinalFileLink ? 'Đã có link' : 'Chờ Admin cập nhật'}
                      </span>
                    </li>
                  </ul>

                  {safeFinalFileLink && (
                    <p className="meta">
                      Studio đã cập nhật link: <code className="final-link-code">{safeFinalFileLink}</code>
                    </p>
                  )}

                  {receiveError && (
                    <div className="chat-feedback-error" role="alert">
                      {receiveError}
                    </div>
                  )}

                  <button
                    className={`gs-btn ${canReceivePhotos ? 'gs-btn--primary' : 'gs-btn--secondary'} gs-btn--block`}
                    type="button"
                    disabled={!canReceivePhotos || receiving}
                    aria-describedby="g9-receive-note"
                    onClick={handleReceiveFinalPhotos}
                  >
                    {receiving ? 'Đang xác nhận nhận ảnh…' : 'Nhận ảnh hoàn thiện'}
                  </button>

                  <p className="note" id="g9-receive-note">
                    {!canAct
                      ? 'Chỉ tài khoản Khách hàng sở hữu booking mới có thể xác nhận nhận ảnh.'
                      : canReceivePhotos
                        ? 'Booking đã đủ điều kiện. Bấm “Nhận ảnh hoàn thiện” để mở link tải và chuyển booking/hội thoại sang trạng thái Hoàn thành.'
                        : 'Chỉ bật khi đã thanh toán đủ 100% và Admin đã cập nhật link file hoàn thiện.'}
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
