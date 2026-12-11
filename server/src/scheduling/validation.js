// Validation shared by Minh's modules; uses the common error shape/middleware.
import { z } from 'zod'
import { isValidDate, isValidTime, parseRange } from '../http/timeRange.js'
import { ID_PATTERN } from '../http/ids.js'
export const id = z.string().regex(ID_PATTERN, 'Mã không hợp lệ.')
export const date = z.string().refine(isValidDate, 'Ngày phải là YYYY-MM-DD hợp lệ.')
export const time = z.string().refine(isValidTime, 'Giờ phải là HH:MM hợp lệ.')
export const range = z.string().refine(value => Boolean(parseRange(value)), 'Nhập khung giờ theo HH:MM–HH:MM, giờ kết thúc sau giờ bắt đầu.')
export const name = z.string().trim().min(1).max(100)
export const empty = z.strictObject({})
