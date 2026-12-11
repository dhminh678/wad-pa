// /api/bookings/:id/photos/preview and /api/bookings/:id/photos/:photoId/file
// (docs/api/05-staff.md, S5, TN §2.9). Owner: Tuấn (T6).
// Mounted at /api/bookings behind requireAuth.
//
// Check order (TN §1.4): 401 (app.js) → 403 role → 400 ids → 404 booking → 403 not assigned /
// not owner → 400 body (multer limits, title, first bytes) → 409 booking state.
// The body is read only after the caller is known to be allowed, and kept in memory until
// it has passed every check: a refused file is never written to disk.
import { Router } from 'express'
import multer from 'multer'
import { requireRole } from '../auth/middleware.js'
import { getById } from '../bookings/repo.js'
import { config } from '../config.js'
import { pool } from '../db/pool.js'
import { withTx } from '../db/tx.js'
import { badRequest, conflict, forbidden, notFound } from '../http/errors.js'
import { checkIds } from '../http/ids.js'
import { getUploadedPhoto, insertUploadedPhoto, isAssignedStaff } from './repo.js'
import { CONTENT_TYPES, detectImageType } from './sniff.js'
import { kindOfKey, readUpload, removeUpload, saveUpload } from './storage.js'

export const router = Router()

const UPLOAD_MESSAGE = 'Dữ liệu ảnh không hợp lệ.'
const FILE_TYPE_MESSAGE = 'Chỉ nhận ảnh JPEG hoặc PNG (kiểm theo nội dung tệp).'
const FILE_MISSING_MESSAGE = 'Chọn một ảnh JPEG hoặc PNG.'
const TITLE_MESSAGE = 'Tiêu đề tối đa 100 ký tự.'
const STATE_MESSAGE = 'Chỉ tải ảnh preview cho booking đang ở trạng thái Đã đặt lịch.'
const DEFAULT_TITLE = 'Preview'

const receiveFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes, files: 1, fields: 2, fieldSize: 4096, parts: 3 },
}).single('file')

async function loadBooking(req, res, next) {
  const booking = await getById(pool, req.params.id)
  if (!booking) throw notFound('Không tìm thấy booking.')
  req.booking = booking
  next()
}

async function requireAssignedStaff(req, res, next) {
  if (!(await isAssignedStaff(pool, req.booking.id, req.user.id))) throw forbidden()
  next()
}

function checkUploadBody(req) {
  const fields = {}
  const rawTitle = req.body?.title
  const title = typeof rawTitle === 'string' ? rawTitle.trim() : ''
  if (title.length > 100) fields.title = TITLE_MESSAGE
  let kind = null
  if (!req.file) fields.file = FILE_MISSING_MESSAGE
  else {
    kind = detectImageType(req.file.buffer)
    if (!kind) fields.file = FILE_TYPE_MESSAGE
  }
  if (Object.keys(fields).length) throw badRequest(UPLOAD_MESSAGE, fields)
  return { title: title || DEFAULT_TITLE, kind }
}

router.post(
  '/:id/photos/preview',
  requireRole('staff'),
  checkIds('id'),
  loadBooking,
  requireAssignedStaff,
  receiveFile,
  async (req, res) => {
    const { title, kind } = checkUploadBody(req)
    let storageKey = null
    try {
      const photo = await withTx(async (db) => {
        const booking = await getById(db, req.booking.id, { forUpdate: true })
        if (!booking || booking.status !== 'Đã đặt lịch') throw conflict(STATE_MESSAGE)
        storageKey = await saveUpload(req.file.buffer, kind)
        return insertUploadedPhoto(db, { bookingId: booking.id, title, storageKey, uploadedBy: req.user.id })
      })
      res.status(201).json(photo)
    } catch (error) {
      if (storageKey) await removeUpload(storageKey).catch(() => {})
      throw error
    }
  },
)

// Owner customer, every Admin, Staff with a job on the booking (TN §2.9 "Ai mở được file").
async function canSee(user, booking) {
  if (user.role === 'admin') return true
  if (user.role === 'customer') return booking.customer_id === user.id
  if (user.role === 'staff') return isAssignedStaff(pool, booking.id, user.id)
  return false
}

router.get(
  '/:id/photos/:photoId/file',
  requireRole('customer', 'admin', 'staff'),
  checkIds('id', 'photoId'),
  loadBooking,
  async (req, res) => {
    const photo = await getUploadedPhoto(pool, req.booking.id, req.params.photoId)
    if (!photo) throw notFound('Không tìm thấy ảnh.')
    if (!(await canSee(req.user, req.booking))) throw forbidden()
    const bytes = await readUpload(photo.storage_key)
    if (!bytes) throw notFound('Không tìm thấy ảnh.')
    const kind = detectImageType(bytes) || kindOfKey(photo.storage_key)
    res.set('Content-Type', CONTENT_TYPES[kind])
    res.set('Content-Disposition', 'inline')
    res.set('Content-Security-Policy', "default-src 'none'")
    res.send(bytes)
  },
)
