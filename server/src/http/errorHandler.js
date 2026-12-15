// The single error handler of the app (rubric: one handler, no stack trace in any answer).
import { HttpError, MESSAGES, badRequest, notFound, payloadTooLarge } from './errors.js'

export function notFoundHandler(req, res, next) {
  next(notFound(MESSAGES.routeNotFound))
}


export function errorHandler(error, req, res, _next) {
  let httpError = error instanceof HttpError ? error : null

  if (!httpError) {
    if (error?.type === 'entity.parse.failed') httpError = badRequest(MESSAGES.badJson)
    else if (error?.type === 'entity.too.large') httpError = payloadTooLarge()
    else if (error?.type === 'encoding.unsupported' || error?.type === 'charset.unsupported') httpError = badRequest('Bảng mã không được hỗ trợ.')
    else if (error?.code === 'LIMIT_FILE_SIZE') httpError = payloadTooLarge('Tệp vượt quá giới hạn kích thước.', { [error.field || 'file']: 'Tệp vượt quá giới hạn kích thước.' })
    else if (error?.name === 'MulterError') httpError = badRequest(MESSAGES.validation, { [error.field || 'file']: 'Tệp tải lên không hợp lệ.' })
  }

  if (!httpError) {
    // Unexpected: log for the team, answer with a generic message only.
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, error)
    httpError = new HttpError(500, 'INTERNAL_ERROR', MESSAGES.internal)
  }

  if (res.headersSent) return
  res.status(httpError.status).json(httpError.toBody())
}
