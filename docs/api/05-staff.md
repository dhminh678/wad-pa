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

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","fields":{"status":"…"}}
}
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

Allowed role: `staff`.

Accepted formats: JPEG, PNG. Maximum size: 10 MB. The mock serves the returned `url` by HTTP GET with the image media type. Uploaded files are held in memory until the mock restarts. Vite forwards `/uploads` in both dev and preview mode.

```sh
curl -i http://localhost:3001/api/bookings/GS-1024/photos/preview \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "title=Preview" \
  -F "file=@{{file:preview.jpg:200KB}};type=image/jpeg"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"photo-2","bookingId":"GS-1024","title":"Preview","url":"…"}
```

- `400` wrong file type or file too large.
- `401` missing or invalid token.
- `403` caller is not Staff.
- `404` booking not found.
- `409` booking is awaiting its deposit, cancelled, or completed. Uploads are allowed only for an uncancelled booking in `Đã đặt lịch`.

## Confirm uploaded preview is available on the booking

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1024","conversationId":"conv-linh","customerId":"u-linh","customerName":"Nguyễn Thùy Linh","packageId":"pkg-premium","packageName":"Gói Tốt nghiệp Premium","date":"2026-10-24","makeup":"13:00–14:00","shoot":"14:00–16:00","room":"Phòng B","status":"Đã đặt lịch","paymentStatus":"Đã thanh toán đủ","total":1800000,"deposit":540000,"remaining":0,"maxEditedPhotos":30,"previewPhotos":[{"id":"photo-1","bookingId":"GS-1024","title":"Ảnh tốt nghiệp mẫu 01","url":"/assets/images/TotNghiep.jpg"},{"id":"photo-2","bookingId":"GS-1024","title":"Preview","url":"/uploads/photo-2.jpg"}],"selectedPhotoIds":["photo-1"],"finalFileLink":"","reminders":[{"id":"rem-1024-24h","title":"Nhắc lịch make-up và chụp trước 24 giờ","scheduledAt":"2026-10-23T13:00:00+07:00","channel":"Email","recipient":"linh@gradstudio.test","emailStatus":"Đã gửi"}]}
```

## Changes

- 2026-11-23: Initial staff jobs and preview-upload contract created.
- 2026-11-24: Documented upload metadata persistence and the booking gallery response.
- 2026-11-24: Updated uploaded preview identifier (`photo-2`) as the uploaded photo is appended to the booking's `previewPhotos` list.
- 2026-11-26: Scope job lists and updates to the authenticated Staff member; add separate Mai/Tuấn examples and a cross-assignment `403` case.
- 2026-11-27: Jobs of a cancelled booking are removed from the job list, jobs follow a rescheduled booking, and preview upload to a cancelled booking answers `409` (see `06-admin.md`).
- 2026-12-10 (PA#4, jobs): Closed job statuses are `Chưa bắt đầu`, `Đang làm`, `Hoàn thành` (any order); added `bookingStatus`, `locked`, `lockReason` and lock rules (cancelled/completed bookings, 70% payment, pending 70% payment, `finalFileLink`). Cancelled booking jobs remain visible as locked. Examples now run standalone against freshly seeded `GS-1001` (`mai`, `tuan`) and `GS-1002` (`staff3`).
