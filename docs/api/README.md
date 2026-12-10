# GradStudio API Contract

Base URL: `/api` — served by the Express server in `server/` (PA#4). Every file below works on its own against a freshly seeded database (`npm run seed`); a file that needs a state the seed does not have creates it first through the API and says so under its `## Changes`.

## Authentication

Protected endpoints require:

```text
Authorization: Bearer <token>
```

Roles: `visitor`, `customer`, `admin`, `staff`, `superadmin`. The role is read only from the signed token (`01-auth.md`), never from a request body.

## Error shape

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ.",
    "fields": {
      "preferredTime": "Khung giờ 09:00 không khả dụng"
    }
  }
}
```

`fields` appears when the problem belongs to named fields (one message per field). No answer ever contains a stack trace.

| `code` | Status | When |
|---|---|---|
| `VALIDATION_ERROR` | `400` | A body, path or query value is missing, has the wrong type, is out of its limits or is unknown; broken JSON; a money field sent by the client |
| `INVALID_SIGNATURE` | `400` | A payment result whose gateway signature, merchant code or amount does not verify (`07-payments.md`) |
| `UNAUTHORIZED` | `401` | No token, a token signed with another secret, `alg: none`, expired, edited, or revoked by logout |
| `FORBIDDEN` | `403` | The caller's role may not call the endpoint, or the item belongs to someone else |
| `NOT_FOUND` | `404` | The id does not exist, or the route does not exist |
| `CONFLICT` | `409` | The action is not allowed in the current state (clash, step out of order, payment pending) — `message` gives the reason |
| `PAYLOAD_TOO_LARGE` | `413` | An upload over the size limit, or a JSON body over 100 KB |
| `INTERNAL_ERROR` | `500` | Unexpected error, with a generic message |

## Status codes

- `200 OK`
- `201 Created`
- `400 Bad Request`
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found`
- `409 Conflict`
- `413 Payload Too Large`
- `500 Internal Server Error`

## Order of checks

Every endpoint checks in this order and answers with the first failure: `401` (token) → `403` (role) → `400` (format of the path id, `^[A-Za-z0-9_-]{1,64}$`) → `404` (no such item) → `403` (not the caller's item) → `400` (body or query) → `409` (state, clash, pending payment).

## Closed sets of values

| Item | Values |
|---|---|
| Conversation `status` | `Chưa trả lời`, `Đang tư vấn`, `Đã chốt lịch`, `Hoàn thành` |
| Proposal `status` | `pending`, `agreed`, `declined`, `superseded` |
| Booking `status` | `Chờ cọc 30%`, `Đã đặt lịch`, `Hoàn thành`, `Đã hủy` |
| Booking `paymentStatus` | `Chờ cọc`, `Đã nhận cọc, chờ đổi giờ`, `Đã cọc 30%`, `Đã thanh toán đủ` |
| Payment `status` | `Chờ thanh toán`, `Đã thanh toán`, `Thất bại` |
| Job `status` | `Chưa bắt đầu`, `Đang làm`, `Hoàn thành` |
| Reminder `emailStatus` | `Chờ gửi`, `Đã gửi`, `Gửi lỗi` |

No endpoint sets a booking `status` or `paymentStatus` directly; they change only through the steps of the flow.

## Values and identifiers

- Money is an integer number of VND computed by the server: `deposit = round(total × 0.3)`, `remaining = total − deposit` (GS-1024: 1.800.000 / 540.000 / 1.260.000). A body that contains `price`, `total`, `deposit`, `remaining` or `amount` is refused with `400`.
- A date is `YYYY-MM-DD`; a time range is `HH:MM–HH:MM` with an en dash (`–`), half-open `[start, end)`, studio time zone `+07:00`.
- Ids are predictable on a fresh seed: the first booking created is `GS-1024`, then `GS-1025`…; new conversations `conv-100`…; messages `msg-2`…; uploaded photos `photo-2`…; Admin accounts `u-admin-2`…; the first proposal of a conversation `proposal-<suffix>` (e.g. `proposal-linh`), then `-2`, `-3`…; jobs `job-<booking number>-makeup|photo|edit`; payments `pay` + 12 hex digits.

## Endpoints

| Method | Path | Roles | Contract |
|---|---|---|---|
| POST | `/api/auth/login` | visitor, customer, admin, staff, superadmin | `01-auth.md` |
| POST | `/api/auth/logout` | customer, admin, staff, superadmin | `01-auth.md` |
| GET | `/api/catalogue` | visitor | `02-catalogue.md` |
| GET | `/api/conversations` | customer, admin | `03-chat.md` |
| POST | `/api/conversations/:id/messages` | customer, admin | `03-chat.md` |
| POST | `/api/conversations/:id/request` | customer | `03-chat.md` |
| POST | `/api/clash-check` | admin | `03-chat.md` |
| POST | `/api/conversations/:id/proposal` | admin | `03-chat.md` |
| POST | `/api/conversations/:id/agree` | customer | `03-chat.md` |
| POST | `/api/bookings` | admin | `04-bookings.md` |
| GET | `/api/bookings` | customer, admin | `04-bookings.md` |
| GET | `/api/bookings/:id` | customer, admin | `04-bookings.md` |
| POST | `/api/bookings/:id/deposit/payment` | customer | `07-payments.md` |
| POST | `/api/bookings/:id/payments/remaining` | customer | `07-payments.md` |
| POST | `/api/bookings/:id/payments/confirm` | customer | `07-payments.md` |
| PUT | `/api/bookings/:id/selection` | customer | `07-payments.md` |
| POST | `/api/bookings/:id/receive` | customer | `07-payments.md` |
| GET | `/api/staff/jobs` | staff | `05-staff.md` |
| PATCH | `/api/staff/jobs/:id` | staff | `05-staff.md` |
| POST | `/api/bookings/:id/photos/preview` | staff | `05-staff.md` |
| GET | `/api/bookings/:id/photos/:photoId/file` | customer, admin, staff | `05-staff.md` |
| PATCH | `/api/bookings/:id` | admin | `06-admin.md` |
| POST | `/api/admin/accounts` | superadmin | `06-admin.md` |
| GET | `/api/admin/accounts` | superadmin | `06-admin.md` |
| GET | `/api/admin/settings` | superadmin | `06-admin.md` |
| PUT | `/api/admin/settings` | superadmin | `06-admin.md` |

## Changes

- 2026-11-24: Reviewed the endpoint inventory and aligned it with the resource contracts.
- 2026-11-24: Added payment-result confirmation and the customer photo-receipt endpoint from the technical agreement.
- 2026-11-24: Added payment confirmation (`/api/bookings/:id/payments/confirm`) and customer photo receipt (`/api/bookings/:id/receive`) endpoints after customer-flow contract review.
- 2026-12-10 (PA#4): The API is served by the Express + PostgreSQL server; each contract file runs on its own on a fresh seed.
- 2026-12-10 (PA#4): Added `PUT /api/bookings/:id/selection` (save the chosen photos) and `GET /api/bookings/:id/photos/:photoId/file` (serve an uploaded preview with a token).
- 2026-12-10 (PA#4): Payment start/confirm, photo selection and photo receipt move from `04-bookings.md` to the new `07-payments.md`.
- 2026-12-10 (PA#4): Added the error codes `INVALID_SIGNATURE` (400) and `PAYLOAD_TOO_LARGE` (413), the fixed order of checks, the closed value sets (booking `Đã hủy`, proposal `superseded`, job `Chưa bắt đầu`/`Đang làm`/`Hoàn thành`, payment and reminder states) and the predictable ids.
