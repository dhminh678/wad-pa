# Admin and Superadmin

## Update or cancel booking (PA#4)

`PATCH /api/bookings/:id`, chỉ admin. Body strict, ít nhất một trường: `date` (ngày thật), `makeup` (range hoặc null), `shoot` (range), `room`, `finalFileLink` (http/https, ≤2000 ký tự), `cancel:true` (phải là trường duy nhất). `status` hoặc `paymentStatus` luôn 409, trường tiền/khác 400. Không có query. Booking không tồn tại 404; role sai 403; định dạng id sai 400.

Đổi giờ/phòng khi `Chờ cọc 30%`/`Đã đặt lịch`, việc chụp chưa Đang làm/Hoàn thành. So sánh giá trị hiện tại trước: gửi giá trị không đổi không kích hoạt kiểm lịch/khóa. Thay đổi thật cần kiểm giờ mở cửa, thời lượng/nối tiếp makeup-shoot, R1; đang thanh toán còn hạn → 409 kèm giờ hết hạn. Gói/giá/nhân sự/extras giữ nguyên. Cọc đã nhận nhưng đang chờ đổi giờ: đổi sang lịch trống → Đã đặt lịch/Đã cọc 30%, tạo việc và nhắc; không yêu cầu khách agree lại. Booking đã hủy/hoàn thành không sửa được.

Hủy khi chưa hoàn thành/đã hủy và không có giao dịch đang chờ còn hạn; đặt `status='Đã hủy'`, cancelled=true, nhả lịch, giữ nguyên các khoản đã thu và trạng thái hội thoại. Việc không bị xóa, được khóa theo trạng thái booking; nhắc chưa gửi bị supersede, response reminders=[]. Thêm link chỉ khi đủ tiền và việc chỉnh ảnh Hoàn thành, không cần mở khóa đổi giờ; khóa chỉnh ảnh sau có link. Trả 200 booking trực tiếp. Tất cả ghi trong transaction; lấy lock lịch trước lock booking (cùng thứ tự với payments).

### Examples (seed mới)

```http
POST /api/auth/login
Content-Type: application/json

{"email":"thao@gradstudio.test","password":"thao-demo"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":…,...}
```

```http
PATCH /api/bookings/GS-1003
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"shoot":"10:00–11:00"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1003","shoot":"10:00–11:00","status":"Chờ cọc 30%",...}
```

```http
PATCH /api/bookings/GS-1003
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"status":"Đã đặt lịch"}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Không được đặt trạng thái trực tiếp."}}
```

```http
PATCH /api/bookings/GS-1002
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"finalFileLink":"https://example.test/GS-1002"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1002","finalFileLink":"https://example.test/GS-1002",...}
```

```http
POST /api/bookings/GS-1002/receive
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1002","status":"Hoàn thành",...}
```

```http
PATCH /api/bookings/GS-1002
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"cancel":true}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Booking đã hoàn thành hoặc đã hủy nên không thể đổi hay hủy lịch."}}
```

```http
PATCH /api/bookings/GS-1003
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"cancel":true}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1003","status":"Đã hủy","cancelled":true,"reminders":[],...}
```

## List admin accounts

**GET** `/api/admin/accounts`

Allowed role: `superadmin`. Lists every account with the role `admin`, oldest first. Superadmin can list and create Admin accounts only; it cannot edit, lock or delete them.

```http
GET /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[{"id":"u-thao","name":"Thảo","email":"thao@gradstudio.test","role":"admin","active":true}]}
```

- `401` missing or invalid token.
- `403` role is not superadmin.

```http
GET /api/admin/accounts
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

## Create admin account

**POST** `/api/admin/accounts`

Allowed role: `superadmin`. Unknown fields are rejected — including `role`: the new account is always an Admin. The server gives the id (`u-admin-2`, `u-admin-3`, …), stores the e-mail in lower case and keeps only a bcrypt hash of the password. The new Admin can sign in at once.

| Field | Type | Required | Limit |
|---|---|---:|---|
| name | string | yes | 2–100 characters after trimming; unique (it is the display name used in schedules) |
| email | string | yes | valid e-mail, at most 254 characters; unique |
| password | string | yes | 8–72 characters |

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"Admin mới","email":"admin2@gradstudio.test","password":"admin2-demo"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"u-admin-2","name":"Admin mới","email":"admin2@gradstudio.test","role":"admin","active":true}
```

- `400` field validation failed, or an unknown field such as `role`.
- `401` missing or invalid token.
- `403` role is not superadmin.
- `409` the e-mail or the name is already used by another account.

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"Admin ba","email":"admin3@gradstudio.test","password":"admin3-demo","role":"superadmin"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu tài khoản không hợp lệ.","fields":{"role":"Trường này không được hỗ trợ."}}}
```

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"A","email":"not-an-email","password":"short"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu tài khoản không hợp lệ.","fields":{"name":"Nhập họ tên từ 2 đến 100 ký tự.","email":"Nhập e-mail hợp lệ.","password":"Mật khẩu từ 8 đến 72 ký tự."}}}
```

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"Admin khác","email":"thao@gradstudio.test","password":"another-demo"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"E-mail đã được dùng cho một tài khoản khác.","fields":{"email":"E-mail đã được dùng cho một tài khoản khác."}}}
```

```http
POST /api/admin/accounts
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"name":"Admin tự tạo","email":"admin4@gradstudio.test","password":"admin4-demo"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

## Get system settings

**GET** `/api/admin/settings`

Allowed role: `superadmin`. Opening hours differ on weekdays (Monday–Friday: `openingTime`–`closingTime`) and at the weekend (Saturday, Sunday: `weekendOpeningTime`–`weekendClosingTime`), studio time (+07:00).

```http
GET /api/admin/settings
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingTime":"08:00","closingTime":"20:00","weekendOpeningTime":"07:30","weekendClosingTime":"20:00","reminderHoursBefore":24}
```

- `401` missing or invalid token.
- `403` role is not superadmin.

```http
GET /api/admin/settings
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

```http
GET /api/admin/settings
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

```http
GET /api/admin/settings
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

## Update system settings

**PUT** `/api/admin/settings`

Allowed role: `superadmin`. Unknown fields are rejected. The answer is the whole settings object after the change.

| Field | Type | Required | Limit |
|---|---|---:|---|
| openingTime | string | yes | `HH:MM`, 00:00–23:59 |
| closingTime | string | yes | `HH:MM`, later than `openingTime` |
| weekendOpeningTime | string | no | `HH:MM`; when missing, the stored value is kept |
| weekendClosingTime | string | no | `HH:MM`, later than the weekend opening time; when missing, the stored value is kept |
| reminderHoursBefore | integer | yes | 1–168 |

New hours apply to proposals, new bookings and rescheduling from now on. Existing bookings keep their time.

```http
PUT /api/admin/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingTime":"08:00","closingTime":"20:00","reminderHoursBefore":24}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingTime":"08:00","closingTime":"20:00","weekendOpeningTime":"07:30","weekendClosingTime":"20:00","reminderHoursBefore":24}
```

```http
PUT /api/admin/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingTime":"08:00","closingTime":"20:00","weekendOpeningTime":"07:00","weekendClosingTime":"21:00","reminderHoursBefore":24}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingTime":"08:00","closingTime":"20:00","weekendOpeningTime":"07:00","weekendClosingTime":"21:00","reminderHoursBefore":24}
```

- `400` a time is not `HH:MM`, a closing time is not later than its opening time, `reminderHoursBefore` is not an integer from 1 to 168, or an unknown field is sent.
- `401` missing or invalid token.
- `403` role is not superadmin.

```http
PUT /api/admin/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingTime":"20:00","closingTime":"08:00","weekendOpeningTime":"7h30","reminderHoursBefore":0}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Cài đặt không hợp lệ.","fields":{"closingTime":"Giờ đóng cửa phải sau giờ mở cửa.","weekendOpeningTime":"Nhập giờ theo HH:MM.","reminderHoursBefore":"Nhập số giờ nguyên từ 1 đến 168."}}}
```

## Changes

- 2026-12-10 (PA#4, Minh): PATCH contract theo TN §2.3–2.4: Đã hủy, giữ việc, khóa thanh toán/chụp/chỉnh, no-op, cọc chờ đổi giờ, link cần đủ tiền + chỉnh xong; ví dụ trên GS-1002/1003 không cần gateway. Phần accounts/settings của Tuấn giữ nguyên.

- 2026-11-23: Initial admin, superadmin, booking-update and settings contract created.
- 2026-11-24: Documented the complete booking response shape returned by the mock.
- 2026-11-24: Updated the successful receive example to return the booking object directly.
- 2026-11-24: Synchronized booking response fields (`maxEditedPhotos`, `previewPhotos`, `selectedPhotoIds`, `reminders`, `finalFileLink`) with `04-bookings.md`.
- 2026-11-26: Add Customer, Staff, and Admin denial examples for Superadmin-only settings.
- 2026-11-27: Define `PATCH /api/bookings/:id` fields, limits and errors for G10; add cancellation (`cancel`, `cancelled`), clash re-check on reschedule and the related staff-job/reminder updates, with `400` and `409` examples. The contract named change/cancel but did not say how to send either.
- 2026-12-11 (PA#4, Tuấn): Settings gain `weekendOpeningTime` and `weekendClosingTime` (PO B4.4); both are optional in `PUT` (missing = keep the stored value), so the PA#3 request still works. `PUT` limits and `400` example added; the `409` "conflicts with an existing schedule" answer is removed — existing bookings keep their time (TN §2.10).
- 2026-12-11 (PA#4, Tuấn): Admin accounts: role `superadmin` stated for both endpoints; `role` in the create body is an unknown field (`400`), the new account is always an Admin; the name must be unique too (`409`); password 8–72 characters; `400`, `409` and `403` examples added.
