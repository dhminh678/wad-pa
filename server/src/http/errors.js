// One error shape for the whole API (docs/api/README.md):
//   { "error": { "code", "message", "fields"? } }
// Throw these from routes/services; errorHandler.js turns them into the answer.

export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
    if (fields && Object.keys(fields).length) this.fields = fields
  }

  toBody() {
    return { error: { code: this.code, message: this.message, ...(this.fields ? { fields: this.fields } : {}) } }
  }
}

export const MESSAGES = Object.freeze({
  validation: 'Dữ liệu không hợp lệ.',
  unauthorized: 'Thiếu hoặc sai token.',
  forbidden: 'Không có quyền truy cập.',
  notFound: 'Không tìm thấy tài nguyên.',
  routeNotFound: 'Không tìm thấy endpoint.',
  badJson: 'JSON không hợp lệ.',
  tooLarge: 'Dữ liệu gửi lên vượt quá giới hạn.',
  internal: 'Máy chủ gặp lỗi, vui lòng thử lại sau.',
  serverPrice: 'Giá do máy chủ tính.',
})

export const badRequest = (message = MESSAGES.validation, fields) => new HttpError(400, 'VALIDATION_ERROR', message, fields)
export const invalidSignature = (message, fields) => new HttpError(400, 'INVALID_SIGNATURE', message, fields)
export const unauthorized = (message = MESSAGES.unauthorized) => new HttpError(401, 'UNAUTHORIZED', message)
export const forbidden = (message = MESSAGES.forbidden) => new HttpError(403, 'FORBIDDEN', message)
export const notFound = (message = MESSAGES.notFound) => new HttpError(404, 'NOT_FOUND', message)
export const conflict = (message, fields) => new HttpError(409, 'CONFLICT', message, fields)
export const payloadTooLarge = (message = MESSAGES.tooLarge, fields) => new HttpError(413, 'PAYLOAD_TOO_LARGE', message, fields)
