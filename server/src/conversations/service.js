import { withTx, lockSchedule } from '../db/tx.js'
import { badRequest, conflict, notFound } from '../http/errors.js'
import { formatRange, parseRange, toMinutes } from '../http/timeRange.js'
import { checkSlot, checkResourceRanges, resolveStaff } from '../scheduling/engine.js'
import { checkOpeningHours } from '../scheduling/hours.js'
import { accessible, addMessage, hasBooking, latestProposal, proposalView, resolveForWrite, supersede } from './repo.js'

export async function getPackage(db, id) {
  if (!id) return null
  const { rows } = await db.query('SELECT * FROM packages WHERE id=$1', [id])
  if (!rows[0]) throw badRequest('Gói không tồn tại.', { packageId: 'Chọn gói có trong hệ thống.' })
  return rows[0]
}
export async function defaultStaff(db, skill) {
  const { rows } = await db.query("SELECT name FROM users WHERE role='staff' AND active=true AND $1=ANY(skills) ORDER BY name,id LIMIT 1", [skill])
  if (!rows[0]) throw conflict('Chưa có nhân sự phù hợp trong hệ thống.')
  return rows[0].name
}
export function validateDuration(pkg, makeup, shoot, needsMakeup) {
  const fields = {}
  if (pkg && shoot.end - shoot.start !== pkg.shoot_minutes) fields.shoot = 'Thời lượng chụp phải đúng gói dịch vụ.'
  if (needsMakeup !== undefined && Boolean(makeup) !== needsMakeup) fields.makeup = needsMakeup ? 'Gói/yêu cầu cần có giờ makeup.' : 'Gói/yêu cầu không có makeup.'
  if (makeup && makeup.end > shoot.start) fields.makeup = 'Makeup phải kết thúc trước hoặc đúng giờ chụp.'
  if (Object.keys(fields).length) throw badRequest('Lịch không hợp lệ.', fields)
}
export function assertSlot(result) {
  if (!result.ok) throw conflict(result.reason, result.field ? { [result.field]: result.reason } : undefined)
}
export async function sendMessage(id, viewer, body) {
  return withTx(async db => {
    const row = await resolveForWrite(db, id, viewer)
    const message = await addMessage(db, row.id, body.text, viewer.role === 'admin' ? 'admin' : 'customer')
    if (viewer.role === 'admin' && row.status === 'Chưa trả lời') await db.query("UPDATE conversations SET status='Đang tư vấn' WHERE id=$1", [row.id])
    return message
  })
}
export async function sendRequest(id, viewer, body) {
  return withTx(async db => {
    const row = await resolveForWrite(db, id, viewer, true)
    const pkg = await getPackage(db, body.packageId)
    if (pkg?.pricing === 'per_person' && (!Number.isInteger(body.headcount) || body.headcount < pkg.min_headcount || body.headcount > pkg.max_headcount)) {
      throw badRequest('Số người không hợp lệ.', { headcount: `Nhập số nguyên ${pkg.min_headcount}–${pkg.max_headcount}.` })
    }
    const previous = await latestProposal(db, row.id)
    const needsMakeup = Boolean(pkg?.includes_makeup || body.extras.includes('Makeup'))
    const makeupArtist = needsMakeup ? previous?.makeup_artist || await defaultStaff(db, 'makeup') : null
    const photographer = previous?.photographer || await defaultStaff(db, 'photo')
    const start = toMinutes(body.preferredTime), shootStart = start + (needsMakeup ? 60 : 0), end = shootStart + (pkg?.shoot_minutes ?? 120)
    if (end >= 1440) throw badRequest('Giờ không hợp lệ.', { preferredTime: 'Buổi chụp phải kết thúc trong cùng ngày.' })
    const people = []
    if (needsMakeup) people.push({ person: await resolveStaff(db, makeupArtist, 'makeup', 'makeupArtist'), range: { start, end: shootStart }, field: 'makeup' })
    people.push({ person: await resolveStaff(db, photographer, 'photo', 'photographer'), range: { start: shootStart, end }, field: 'shoot' })
    const { rows: rooms } = await db.query('SELECT name FROM rooms ORDER BY name LIMIT 1')
    const checked = await checkResourceRanges(db, { date: body.preferredDate, people, room: previous?.room ?? rooms[0]?.name, roomRange: null })
    if (!checked.ok) throw conflict(checked.reason, { preferredTime: checked.reason })
    const old = row.request
    const changed = previous && (
      body.preferredDate !== previous.day
      || body.preferredTime !== formatRange(previous.makeup_start ?? previous.shoot_start, previous.makeup_end ?? previous.shoot_end).slice(0, 5)
      || ((body.packageId ?? null) !== (old?.packageId ?? null))
      || (needsMakeup !== (previous.makeup_start !== null))
    )
    if (changed) await supersede(db, row.id)
    const saved = { ...body, headcount: pkg?.pricing === 'per_person' ? body.headcount : null }
    const status = changed ? 'Đang tư vấn' : row.status
    await db.query('UPDATE conversations SET day=$2,request=$3,status=$4,block_reason=$5,updated_at=clock_timestamp() WHERE id=$1',
      [row.id, body.preferredDate, JSON.stringify(saved), status, changed ? 'Khách đã gửi yêu cầu đổi giờ' : row.block_reason])
    const message = await addMessage(db, row.id,
      `Yêu cầu ${body.shootType}: ${body.preferredDate} lúc ${body.preferredTime}${body.headcount ? `, ${body.headcount} người` : ''}${body.extras.length ? `, ${body.extras.join(', ')}` : ''}.`, 'customer')
    return { requestId: message.id, conversationId: row.id, ...saved, status }
  })
}
export async function propose(id, viewer, body) {
  return withTx(async db => {
    await lockSchedule(db)
    const row = await accessible(db, id, viewer, { forUpdate: true })
    if (await hasBooking(db, row.id) || row.status === 'Hoàn thành') throw conflict('Hội thoại đã có booking hoặc đã hoàn thành.')
    const previous = await latestProposal(db, row.id)
    const day = body.date ?? row.request?.preferredDate ?? row.day
    if (!day) throw badRequest('Thiếu ngày chụp.', { date: 'Chọn ngày chụp.' })
    const pkg = await getPackage(db, body.packageId ?? row.request?.packageId)
    const makeup = body.makeup ? parseRange(body.makeup) : null, shoot = parseRange(body.shoot)
    validateDuration(pkg, makeup, shoot, pkg ? Boolean(pkg.includes_makeup || row.request?.extras?.includes('Makeup')) : undefined)
    const makeupArtist = makeup ? body.makeupArtist ?? previous?.makeup_artist ?? await defaultStaff(db, 'makeup') : null
    const photographer = body.photographer ?? previous?.photographer ?? await defaultStaff(db, 'photo')
    assertSlot(await checkSlot(db, { date: day, makeup: body.makeup, shoot: body.shoot, room: body.room, makeupArtist, photographer }))
    assertSlot(await checkOpeningHours(db, day, [body.makeup, body.shoot]))
    await supersede(db, row.id)
    const { rows: [{ n }] } = await db.query('SELECT count(*)::int AS n FROM proposals WHERE conversation_id=$1', [row.id])
    const proposalId = `proposal-${row.id.slice(5)}${n ? `-${n + 1}` : ''}`
    const { rows: [created] } = await db.query(
      `INSERT INTO proposals (id,conversation_id,status,day,makeup_start,makeup_end,shoot_start,shoot_end,room,makeup_artist,photographer,created_at)
       VALUES ($1,$2,'pending',$3,$4,$5,$6,$7,$8,$9,$10,clock_timestamp()) RETURNING *`,
      [proposalId, row.id, day, makeup?.start ?? null, makeup?.end ?? null, shoot.start, shoot.end, body.room, makeupArtist, photographer])
    const request = body.packageId ? { ...row.request, packageId: body.packageId } : row.request
    await db.query("UPDATE conversations SET day=$2,status='Đang tư vấn',block_reason=NULL,request=$3,updated_at=clock_timestamp() WHERE id=$1", [row.id, day, request ? JSON.stringify(request) : null])
    return proposalView(created)
  })
}
export async function respond(id, viewer, body) {
  return withTx(async db => {
    const row = await accessible(db, id, viewer, { forUpdate: true })
    const { rows: [target] } = await db.query('SELECT * FROM proposals WHERE id=$1 AND conversation_id=$2', [body.proposalId, id])
    if (!target) throw notFound('Không tìm thấy đề xuất.')
    const current = await latestProposal(db, id)
    if (current?.id !== target.id || target.status !== 'pending' || await hasBooking(db, id) || row.status === 'Hoàn thành') throw conflict('Đề xuất đã được thay thế hoặc không còn hiệu lực.')
    const status = body.decision === 'agree' ? 'Đã chốt lịch' : 'Đang tư vấn'
    const proposalStatus = body.decision === 'agree' ? 'agreed' : 'declined'
    await db.query('UPDATE proposals SET status=$2 WHERE id=$1', [target.id, proposalStatus])
    await db.query('UPDATE conversations SET status=$2,block_reason=NULL,updated_at=clock_timestamp() WHERE id=$1', [id, status])
    return { status, decision: body.decision, proposalId: target.id, proposalStatus }
  })
}
