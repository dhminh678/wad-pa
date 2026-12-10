// S5 — upload with no limits (rubric S5, TN §2.9, docs/api/05-staff.md):
// the type comes from the first bytes, one byte over the limit is refused, the stored name is
// made by the server, a stored file is served only as an image and only to the people allowed
// to see it (owner, Admins, Staff with a job on the booking).
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { client, login, resetDb, sql, startApp } from './helpers.js'

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const LIMIT = 10 * 1024 * 1024 // MAX_UPLOAD_BYTES in the test environment
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(2044, 0x11)])
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(1016, 0x22)])
const HTML = Buffer.from('<!DOCTYPE html><html><body><script>alert(document.cookie)</script></body></html>')

let app
let uploadDir
const tokens = {}
before(async () => {
  app = await startApp()
  await resetDb()
  uploadDir = process.env.UPLOAD_DIR
  for (const name of ['linh', 'customer2', 'thao', 'mai', 'tuan', 'staff3', 'superadmin']) tokens[name] = await login(app, name)
})
after(async () => { await app?.close() })

const as = (name) => client(app, tokens[name])
const upload = (name, bookingId, file, extra = {}) =>
  as(name).postForm(`/api/bookings/${bookingId}/photos/preview`, { title: 'Preview', ...extra, file })
const storedFiles = () => (fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir).sort() : [])
const photoRows = async () => (await sql(app, 'SELECT count(*)::int AS n FROM photos WHERE storage_key IS NOT NULL'))[0].n

test('S5 assigned staff uploads a JPEG and a PNG: server-made names, served back as images', async () => {
  const jpeg = await upload('tuan', 'GS-1001', { data: JPEG, filename: 'anh.jpg', type: 'image/jpeg' })
  assert.equal(jpeg.status, 201)
  assert.deepEqual(Object.keys(jpeg.body).sort(), ['bookingId', 'id', 'title', 'url'])
  assert.equal(jpeg.body.bookingId, 'GS-1001')
  assert.equal(jpeg.body.title, 'Preview')
  assert.match(jpeg.body.id, /^photo-\d+$/)
  assert.equal(jpeg.body.url, `/api/bookings/GS-1001/photos/${jpeg.body.id}/file`)

  const [row] = await sql(app, 'SELECT booking_id, storage_key, uploaded_by FROM photos WHERE id = $1', [jpeg.body.id])
  assert.equal(row.booking_id, 'GS-1001')
  assert.equal(row.uploaded_by, 'u-tuan')
  assert.match(row.storage_key, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/)
  assert.ok(storedFiles().includes(row.storage_key))
  assert.deepEqual(fs.readFileSync(path.join(uploadDir, row.storage_key)), JPEG)

  const served = await as('customer2').get(jpeg.body.url)
  assert.equal(served.status, 200)
  assert.equal(served.headers['content-type'], 'image/jpeg')
  assert.equal(served.headers['x-content-type-options'], 'nosniff')
  assert.deepEqual(served.body, JPEG)

  const png = await upload('mai', 'GS-1001', { data: PNG, filename: 'anh.jpg', type: 'image/jpeg' }, { title: 'Ảnh PNG' })
  assert.equal(png.status, 201)
  assert.equal(png.body.title, 'Ảnh PNG')
  const [pngRow] = await sql(app, 'SELECT storage_key FROM photos WHERE id = $1', [png.body.id])
  assert.match(pngRow.storage_key, /\.png$/, 'the extension follows the detected type, not the sent name')
  const servedPng = await as('thao').get(png.body.url)
  assert.equal(servedPng.status, 200)
  assert.equal(servedPng.headers['content-type'], 'image/png')

  const noTitle = await as('tuan').postForm('/api/bookings/GS-1001/photos/preview', { file: { data: JPEG, filename: 'x.jpg', type: 'image/jpeg' } })
  assert.equal(noTitle.status, 201)
  assert.equal(noTitle.body.title, 'Preview')
})

test('S5 the type comes from the first bytes: HTML named photo.jpg is refused and nothing is stored', async () => {
  const filesBefore = storedFiles()
  const rowsBefore = await photoRows()
  const refused = [
    { data: HTML, filename: 'photo.jpg', type: 'image/jpeg' },
    { data: Buffer.from('%PDF-1.4\n%fake\n'), filename: 'scan.png', type: 'image/png' },
    { data: Buffer.from('just text'), filename: 'note.jpg', type: 'image/jpeg' },
    { data: Buffer.alloc(0), filename: 'empty.jpg', type: 'image/jpeg' },
    { data: Buffer.from([0xff, 0xd8]), filename: 'cut.jpg', type: 'image/jpeg' },
  ]
  for (const file of refused) {
    const response = await upload('tuan', 'GS-1001', file)
    assert.equal(response.status, 400, file.filename)
    assert.equal(response.body.error.code, 'VALIDATION_ERROR')
    assert.ok(response.body.error.fields.file, file.filename)
  }
  const html = await upload('tuan', 'GS-1001', refused[0])
  assert.deepEqual(html.body, {
    error: { code: 'VALIDATION_ERROR', message: 'Dữ liệu ảnh không hợp lệ.', fields: { file: 'Chỉ nhận ảnh JPEG hoặc PNG (kiểm theo nội dung tệp).' } },
  })
  assert.deepEqual(storedFiles(), filesBefore)
  assert.equal(await photoRows(), rowsBefore)

  const missing = await as('tuan').postForm('/api/bookings/GS-1001/photos/preview', { title: 'Không có tệp' })
  assert.equal(missing.status, 400)
  assert.ok(missing.body.error.fields.file)

  // A real JPEG declared as text/html with an .html name is still just a JPEG.
  const disguised = await upload('tuan', 'GS-1001', { data: JPEG, filename: 'page.html', type: 'text/html' })
  assert.equal(disguised.status, 201)
  const served = await as('thao').get(disguised.body.url)
  assert.equal(served.headers['content-type'], 'image/jpeg')
})

test('S5 one byte over MAX_UPLOAD_BYTES answers 413 and stores nothing; exactly the limit is accepted', async () => {
  const filesBefore = storedFiles()
  const rowsBefore = await photoRows()
  const tooBig = Buffer.alloc(LIMIT + 1, 0x33)
  JPEG.copy(tooBig, 0, 0, 4)
  const refused = await upload('tuan', 'GS-1001', { data: tooBig, filename: 'big.jpg', type: 'image/jpeg' })
  assert.equal(refused.status, 413)
  assert.equal(refused.body.error.code, 'PAYLOAD_TOO_LARGE')
  assert.ok(refused.body.error.fields.file)
  assert.deepEqual(storedFiles(), filesBefore)
  assert.equal(await photoRows(), rowsBefore)

  const atLimit = tooBig.subarray(0, LIMIT)
  const accepted = await upload('tuan', 'GS-1001', { data: atLimit, filename: 'limit.jpg', type: 'image/jpeg' })
  assert.equal(accepted.status, 201)
  assert.equal(storedFiles().length, filesBefore.length + 1)
})

test('S5 a file name like ../../index.js never becomes a path', async () => {
  const filesBefore = storedFiles()
  const response = await upload('tuan', 'GS-1001', { data: JPEG, filename: '../../index.js', type: 'application/javascript' })
  assert.equal(response.status, 201)
  const [row] = await sql(app, 'SELECT storage_key FROM photos WHERE id = $1', [response.body.id])
  assert.match(row.storage_key, /^[0-9a-f-]{36}\.jpg$/)
  const added = storedFiles().filter((name) => !filesBefore.includes(name))
  assert.deepEqual(added, [row.storage_key])
  assert.equal(fs.existsSync(path.resolve(uploadDir, '../../index.js')), false)
  assert.equal(fs.existsSync(path.join(serverDir, 'index.js')), false)
  assert.equal(fs.existsSync(path.join(serverDir, 'src', 'index.js')), false)

  const served = await as('customer2').get(response.body.url)
  assert.equal(served.status, 200)
  assert.equal(served.headers['content-type'], 'image/jpeg')
})

test('S5 only Staff with a job on an open booking may upload', async () => {
  const filesBefore = storedFiles()
  const file = { data: JPEG, filename: 'a.jpg', type: 'image/jpeg' }

  const noToken = await client(app).postForm('/api/bookings/GS-1001/photos/preview', { file })
  assert.equal(noToken.status, 401)
  for (const name of ['customer2', 'linh', 'thao', 'superadmin']) {
    const response = await upload(name, 'GS-1001', file)
    assert.equal(response.status, 403, name)
  }
  const notAssigned = await upload('staff3', 'GS-1001', file)
  assert.equal(notAssigned.status, 403)
  assert.equal(notAssigned.body.error.code, 'FORBIDDEN')
  const unknown = await upload('tuan', 'GS-9999', file)
  assert.equal(unknown.status, 404)
  const badId = await upload('tuan', 'GS-1001%27%20OR%20%271%27%3D%271', file)
  assert.equal(badId.status, 400)

  // Booking awaiting its deposit: give Tuấn a job on GS-1003 so only the state is wrong.
  await sql(app, "INSERT INTO jobs (id, booking_id, staff_id, work, status) VALUES ('job-1003-test', 'GS-1003', 'u-tuan', 'Chụp ảnh', 'Chưa bắt đầu')")
  const awaitingDeposit = await upload('tuan', 'GS-1003', file)
  assert.equal(awaitingDeposit.status, 409)
  assert.equal(awaitingDeposit.body.error.code, 'CONFLICT')
  await sql(app, "DELETE FROM jobs WHERE id = 'job-1003-test'")

  await sql(app, "UPDATE bookings SET status = 'Đã hủy' WHERE id = 'GS-1001'")
  const cancelled = await upload('tuan', 'GS-1001', file)
  assert.equal(cancelled.status, 409)
  await sql(app, "UPDATE bookings SET status = 'Đã đặt lịch' WHERE id = 'GS-1001'")
  assert.deepEqual(storedFiles(), filesBefore)

  const staff3Own = await upload('staff3', 'GS-1002', file)
  assert.equal(staff3Own.status, 201, 'staff3 has jobs on GS-1002')

  const longTitle = await upload('tuan', 'GS-1001', file, { title: 'x'.repeat(101) })
  assert.equal(longTitle.status, 400)
  assert.ok(longTitle.body.error.fields.title)
})

test('S5 an uploaded file opens only for the owner, Admins and assigned Staff, always with a token', async () => {
  const uploaded = await upload('tuan', 'GS-1001', { data: JPEG, filename: 'a.jpg', type: 'image/jpeg' })
  assert.equal(uploaded.status, 201)
  const url = uploaded.body.url

  const noToken = await client(app).get(url)
  assert.equal(noToken.status, 401)
  assert.equal(noToken.body.error.code, 'UNAUTHORIZED')
  for (const name of ['customer2', 'thao', 'tuan', 'mai']) {
    const response = await as(name).get(url)
    assert.equal(response.status, 200, name)
    assert.equal(response.headers['content-type'], 'image/jpeg')
  }
  for (const name of ['linh', 'staff3', 'superadmin']) {
    const response = await as(name).get(url)
    assert.equal(response.status, 403, name)
    assert.deepEqual(response.body, { error: { code: 'FORBIDDEN', message: 'Không có quyền truy cập.' } })
  }

  const otherBooking = await as('thao').get(url.replace('GS-1001', 'GS-1002'))
  assert.equal(otherBooking.status, 404)
  const unknownPhoto = await as('thao').get('/api/bookings/GS-1001/photos/photo-999/file')
  assert.equal(unknownPhoto.status, 404)
  const seedSample = await as('customer2').get('/api/bookings/GS-1001/photos/photo-1001-1/file')
  assert.equal(seedSample.status, 404, 'seed samples are public front-end files, not stored uploads')
  const traversal = await as('thao').get('/api/bookings/GS-1001/photos/..%2F..%2Fpackage.json/file')
  assert.equal(traversal.status, 400)
})
