# Staff and Previews

## List assigned jobs

**GET** `/api/staff/jobs`

Allowed role: `staff`. Returns only jobs assigned to the authenticated staff member, ordered deterministically, with `bookingStatus`, `locked`, and `lockReason`. Jobs of cancelled bookings remain visible with `bookingStatus: "Đã hủy"`, `locked: true`, and `lockReason: "Booking đã hủy"`.

```http
GET /api/staff/jobs
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[{"id":"job-1001-makeup","bookingId":"GS-1001","staffName":"Mai","work":"Make-up","date":"2026-10-23","time":"09:00–10:00","room":"Phòng A","status":"Hoàn thành","bookingStatus":"Đã đặt lịch","locked":false,"lockReason":""}]}
```

- `401` missing or invalid token.
- `403` role is not staff.

```http
GET /api/staff/jobs
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[{"id":"job-1001-photo","bookingId":"GS-1001","staffName":"Tuấn","work":"Chụp ảnh","date":"2026-10-23","time":"10:00–12:00","room":"Phòng A","status":"Hoàn thành","bookingStatus":"Đã đặt lịch","locked":false,"lockReason":""},{"id":"job-1001-edit","bookingId":"GS-1001","staffName":"Tuấn","work":"Chỉnh ảnh","date":"2026-10-23","time":"","room":"","status":"Chưa bắt đầu","bookingStatus":"Đã đặt lịch","locked":true,"lockReason":"…"}]}
```

## Update job

**PATCH** `/api/staff/jobs/:id`

Allowed role: `staff` (assigned to the job). Valid `status` values are `Chưa bắt đầu`, `Đang làm`, and `Hoàn thành` (any transition order allowed unless locked).

Lock rules (`409 CONFLICT` with `lockReason`):
- Booking is `Đã hủy` or `Hoàn thành`: all jobs locked.
- `Make-up` and `Chụp ảnh`: locked once the booking is `Đã thanh toán đủ`; also locked from leaving `Hoàn thành` while an unexpired `remaining` (70%) payment is `Chờ thanh toán`.
- `Chỉnh ảnh`: cannot leave `Chưa bắt đầu` before the booking is `Đã thanh toán đủ`; locked once Admin sets `finalFileLink`.

```http
PATCH /api/staff/jobs/job-1001-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{"status":"Đang làm"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"job-1001-makeup","status":"Đang làm"}
```

```http
PATCH /api/staff/jobs/job-1001-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{"status":"Hoàn thành"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"job-1001-makeup","status":"Hoàn thành"}
```

```http
PATCH /api/staff/jobs/job-1001-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{"status":"Đã phân công"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","fields":{"status":"…"}}}
```

```http
PATCH /api/staff/jobs/job-1001-photo
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status":"Đang làm"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Nhân viên không được phân công công việc này."}}
```

```http
PATCH /api/staff/jobs/job-1001-edit
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status":"Đang làm"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

```http
PATCH /api/staff/jobs/job-1002-photo
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status":"Đang làm"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

- `400` status is invalid or unknown fields are sent.
- `403` caller is not assigned to this job.
- `404` job not found.
- `409` job is locked in the current booking/payment state.

## Upload preview photo

**POST** `/api/bookings/:id/photos/preview`

Allowed role: `staff` with a job on this booking (any job: make-up, photo or edit). Other staff get `403`. The booking must be `Đã đặt lịch`.

Multipart form fields:

| Field | Type | Required | Limit |
|---|---|---:|---|
| file | file | yes | a JPEG or PNG image, at most `MAX_UPLOAD_BYTES` (10 MB) |
| title | string | no | at most 100 characters; `Preview` when missing or empty |

How the server treats the file (S5):

- The type is decided from the **first bytes** of the file (`FF D8 FF` = JPEG, `89 50 4E 47 0D 0A 1A 0A` = PNG). The file name and the declared `Content-Type` are ignored. Anything else — an HTML page named `photo.jpg`, a PDF, an empty file — is refused with `400` and nothing is stored.
- One byte over the limit answers `413` and nothing is stored.
- The file is stored under a name the server makes up (a random UUID plus `.jpg` or `.png` from the detected type) in `UPLOAD_DIR`; the sent file name is never part of a path.
- The photo gets the id `photo-<n>` and is added to the booking's `previewPhotos` at once (see `GET /api/bookings/:id` in `04-bookings.md`). Its `url` is the protected file endpoint below.

Run from the repository root (the example uploads a real JPEG of the front end):

```sh
curl -i http://localhost:3001/api/bookings/GS-1001/photos/preview \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "title=Preview" \
  -F "file=@client/public/assets/images/ChanDung.jpg;type=image/jpeg"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"photo-2","bookingId":"GS-1001","title":"Preview","url":"/api/bookings/GS-1001/photos/photo-2/file"}
```

- `400` no file, a file that is not JPEG or PNG by its content, a title over 100 characters, or an unexpected form field.
- `401` missing or invalid token.
- `403` caller is not Staff, or is Staff without a job on this booking.
- `404` booking not found.
- `409` the booking is not `Đã đặt lịch` (awaiting its deposit, cancelled or completed).
- `413` the file is larger than `MAX_UPLOAD_BYTES`.

A file name that tries to leave the upload folder is just ignored:

```sh
curl -i http://localhost:3001/api/bookings/GS-1001/photos/preview \
  -H "Authorization: Bearer {{token:mai}}" \
  -F "file=@client/public/assets/images/KyYeu.jpg;type=image/jpeg;filename=../../index.js"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"photo-3","bookingId":"GS-1001","title":"Preview","url":"/api/bookings/GS-1001/photos/photo-3/file"}
```

An HTML page named `photo.jpg` and declared as `image/jpeg`:

```sh
curl -i http://localhost:3001/api/bookings/GS-1001/photos/preview \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@docs/api/fixtures/html-named-photo.jpg;type=image/jpeg;filename=photo.jpg"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu ảnh không hợp lệ.","fields":{"file":"Chỉ nhận ảnh JPEG hoặc PNG (kiểm theo nội dung tệp)."}}}
```

A PNG one step over 10 MB:

```sh
curl -i http://localhost:3001/api/bookings/GS-1001/photos/preview \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:big.png:10.01MB}};type=image/png"
```

```http
HTTP/1.1 413 Payload Too Large
Content-Type: application/json

{"error":{"code":"PAYLOAD_TOO_LARGE","message":"Tệp vượt quá giới hạn kích thước.","fields":{"file":"Tệp vượt quá giới hạn kích thước."}}}
```

Staff without a job on the booking (`staff3` works on `GS-1002` only):

```sh
curl -i http://localhost:3001/api/bookings/GS-1001/photos/preview \
  -H "Authorization: Bearer {{token:staff3}}" \
  -F "file=@client/public/assets/images/ChanDung.jpg;type=image/jpeg"
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

## Get an uploaded preview file

**GET** `/api/bookings/:id/photos/:photoId/file`

Allowed: the customer who owns the booking, every Admin, and Staff with a job on the booking — always with `Authorization: Bearer` (an `<img src>` sends no header, so the front end loads it with `fetch` and shows a `blob:` URL). Answers the stored bytes with `Content-Type: image/jpeg` or `image/png` (from the detected type, never `text/html`) and `X-Content-Type-Options: nosniff`. The seed's sample previews (`/assets/images/…`) are public files of the front end, not this endpoint.

```http
GET /api/bookings/GS-1001/photos/photo-2/file
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: image/jpeg
X-Content-Type-Options: nosniff
```

- `401` missing or invalid token.
- `403` Superadmin, another customer, or Staff without a job on the booking.
- `404` booking not found, or no uploaded file with this id on this booking.

```http
GET /api/bookings/GS-1001/photos/photo-2/file
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
GET /api/bookings/GS-1001/photos/photo-2/file
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

```http
GET /api/bookings/GS-1001/photos/photo-2/file
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: image/jpeg
```

```http
GET /api/bookings/GS-1002/photos/photo-2/file
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"Không tìm thấy ảnh."}}
```

## Changes

- 2026-11-23: Initial staff jobs and preview-upload contract created.
- 2026-11-24: Documented upload metadata persistence and the booking gallery response.
- 2026-11-24: Updated uploaded preview identifier (`photo-2`) as the uploaded photo is appended to the booking's `previewPhotos` list.
- 2026-11-26: Scope job lists and updates to the authenticated Staff member; add separate Mai/Tuấn examples and a cross-assignment `403` case.
- 2026-11-27: Jobs of a cancelled booking are removed from the job list, jobs follow a rescheduled booking, and preview upload to a cancelled booking answers `409` (see `06-admin.md`).
- 2026-12-10 (PA#4, jobs): Closed job statuses are `Chưa bắt đầu`, `Đang làm`, `Hoàn thành` (any order); added `bookingStatus`, `locked`, `lockReason` and lock rules (cancelled/completed bookings, 70% payment, pending 70% payment, `finalFileLink`). Cancelled booking jobs remain visible as locked. Examples now run standalone against freshly seeded `GS-1001` (`mai`, `tuan`) and `GS-1002` (`staff3`).
- 2026-12-11 (PA#4, upload — Tuấn): S5 rules for `POST …/photos/preview`: only Staff with a job on the booking (`403` otherwise); the type comes from the first bytes, not the name or declared type (`400`); over `MAX_UPLOAD_BYTES` → `413` (was `400`); server-made storage name; `title` optional. Examples run on the seeded `GS-1001` with a real JPEG of the front end and `docs/api/fixtures/html-named-photo.jpg`.
- 2026-12-11 (PA#4, upload — Tuấn): New `GET /api/bookings/:id/photos/:photoId/file` (owner, Admin, assigned Staff; token required; image content type only). Uploaded `url` values now point to it instead of `/uploads/…`. The PA#3 section "Confirm uploaded preview is available on the booking" is replaced by a pointer to `GET /api/bookings/:id` in `04-bookings.md`, whose booking shape is owned there.
