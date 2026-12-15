# BACKEND.md — GradStudio PA#4 (Back end in Express)

## 1. Team

| Full name | Student ID | Main parts |
|---|---|---|
| Nguyễn Anh Tuấn | 23120184 | Server skeleton, config, database and seed, sign-in/JWT/roles, catalogue, Admin accounts and settings, uploads, S1–S5 tests, client sign-in/401/route changes, packaging |
| Lê Công Phúc | 23120330 | VNPay sandbox payments (deposit, 70%), staff jobs, photo choice and receipt, reminder e-mails |
| Đặng Hồng Minh | 24120090 | Chat, clash check and suggestions, proposals, bookings (create, change, cancel, final link) |

Commits authored `dhminh678`, `Minh761` and `Đặng Hông Minh` are Đặng Hồng Minh's (his GitHub and local Git names).

## 2. How to run it

Database: **PostgreSQL 17** (any empty database reachable through `DATABASE_URL`). Node.js 22.

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env      # set DATABASE_URL (empty database) and a long random JWT_SECRET; add marking.env's VNP_* lines
npm run seed              # drop + create the schema, load the demo data (same state every time)
npm start                 # http://localhost:3001/api
npm test                  # offline; WIPES and reseeds the database in DATABASE_URL — use an empty test database
npm run reminders         # one pass of due reminder e-mails (R9), then exit
```

Front end: `client/dist/` is built against this server. `cd client && npm ci --ignore-scripts && npm run build && npm run preview` serves it on `http://localhost:4173` and forwards `/api` and `/uploads` to `http://localhost:3001` (`client/vite.config.js`). Port 4173 matches `VNP_RETURN_URL`.

Variables (`server/.env.example`; only `server/src/config.js` reads them):

| Variable | Meaning |
|---|---|
| `PORT` | HTTP port (3001); the server listens on every interface |
| `DATABASE_URL` | The only way the server finds PostgreSQL |
| `JWT_SECRET` | Required, no default; without it the server stops with a message |
| `JWT_EXPIRES_IN` | Token lifetime, at most 24h (`8h`) |
| `BCRYPT_ROUNDS` | bcryptjs cost factor (10; tests use 4) |
| `CORS_ORIGIN` | Empty = no CORS header at all; otherwise one exact origin, never `*` |
| `UPLOAD_DIR` | Folder for uploaded previews, relative to `server/`, outside `server/src/` (`../uploads`) |
| `MAX_UPLOAD_BYTES` | Upload size limit (10 MB) |
| `APP_NOW` | "Today" for due reminders only (`2026-10-23T14:00:00+07:00`) |
| `PAYMENT_TTL_MINUTES` | Minutes a started payment stays valid (15), deposit and 70% alike |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET` | VNPay sandbox merchant code and hash secret (from `marking.env`) |
| `VNP_URL` | VNPay sandbox payment page (`https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`) |
| `VNP_RETURN_URL` | Return page of the front end (`http://localhost:4173/thanh-toan/ket-qua`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | SMTP for reminder e-mails (Mailpit when marking) |
| `STUDIO_NAME`, `STUDIO_ADDRESS` | Studio name and address in reminder e-mails |
| `REMINDER_INTERVAL_SECONDS` | 0 = only `npm run reminders`; > 0 = the server also sends due reminders every N seconds |

## 3. Demo accounts

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| linh | Customer — Nguyễn Thùy Linh, the brief's example | linh@gradstudio.test | linh-demo |
| customer2 | Customer — Trần Minh Khang, owns GS-1001, GS-1002, GS-1003 | customer2@gradstudio.test | customer2-demo |
| thao | Admin — Thảo | thao@gradstudio.test | thao-demo |
| mai | Staff — make-up artist Mai, busy 08:00–12:00 on 24/10/2026 | mai@gradstudio.test | mai-demo |
| tuan | Staff — photographer/editor Tuấn of GS-1024 | tuan@gradstudio.test | tuan-demo |
| staff3 | Staff — photographer/editor Hà, not assigned to GS-1024 | staff3@gradstudio.test | staff3-demo |
| superadmin | Superadmin | superadmin@gradstudio.test | superadmin-demo |

Seed story: `conv-linh` has a pending proposal (make-up 13:00–14:00 with Mai, shoot 14:00–16:00 with Tuấn in Phòng B on 24/10/2026); GS-1024 is created only after Linh agrees. customer2's GS-1001 is booked with a 30% deposit (shoot job done, previews `photo-1001-1…3`), GS-1002 is fully paid, GS-1003 waits for its deposit.

## 4. Data model

PostgreSQL 17, one file: `server/src/db/schema.sql` (`npm run seed` drops the `public` schema, runs it, then loads `server/src/db/seedData.js`). Times of day are stored as **minutes after midnight** (`smallint`) and days as `date`, in studio time (UTC+7); money is whole **VND** in `integer`.

| Table | Holds | Links and rules |
|---|---|---|
| `users` | Every account: customer, admin, staff, superadmin | `email` and display `name` unique; only `password_hash` (bcryptjs), no readable password; `skills` for staff; `active=false` makes old tokens stop working |
| `revoked_tokens` | `jti` of signed-out tokens until they expire | Checked on every authenticated request |
| `settings` | Exactly one row (`id = 1`): weekday and weekend opening/closing, `reminder_hours_before` | Read by scheduling and reminders through `admin/repo.getSettings` |
| `rooms`, `staff_unavailability` | Studio rooms; staff busy time outside bookings (`staff_id` → `users`) | Used by the clash check (R1) |
| `services`, `packages`, `extras`, `reviews`, `sample_photos` | The public catalogue | Read from the database, ordered by `position`; `packages.pricing` is `fixed` or `per_person` (with `min_headcount`/`max_headcount`) |
| `conversations` | One chat thread per customer request (`customer_id` → `users`) | `status` changes automatically; `request` (JSON) keeps package, headcount, extras and the wished time |
| `messages` | Chat messages (`conversation_id` → `conversations`) | `sender` is `customer` or `admin`; plain text |
| `proposals` | Times the studio proposes (`conversation_id` → `conversations`) | History kept as `pending` / `agreed` / `declined` / `superseded`; a booking can only come from an `agreed` one (R2) |
| `bookings` | One per conversation (`conversation_id UNIQUE`); id `GS-<n>` from `booking_seq`; staff as `users` ids | `total`, `deposit`, `remaining_due` and `headcount` are snapshots computed by the server (R3); `status` and `payment_status` change only in service code |
| `photos`, `booking_selection` | Preview photos of a booking (`booking_id`); the customer's chosen ones (`booking_id`, `photo_id`) | `storage_key` = server-made file name of an upload, `NULL` for seeded static images; the choice is replaced as a whole and locked once fully paid (R5) |
| `payments` | VNPay attempts (`booking_id`, `kind` = `deposit` / `remaining`, `amount`, `status`, `expires_at`, `received_late`, `raw_result`) | Partial unique index `payments_one_pending`: at most one pending payment per booking and kind; expired pending rows turn `Thất bại` before any check |
| `jobs` | Make-up / photo / edit work (`booking_id`, `staff_id`, `work`, `status`) | Created when the deposit is confirmed; `UNIQUE (booking_id, work)`; never deleted (a cancelled booking keeps them, locked); also decides which staff may upload previews (S5) |
| `reminders` | Reminder e-mails (`booking_id`, `scheduled_at`, `recipient`, `email_status`, `sent_at`) | `superseded` marks unsent reminders replaced after a reschedule or a cancellation; sent ones are kept |

Server-made ids come from sequences (`conv_seq`, `msg_seq`, `photo_seq`, `admin_seq`, `booking_seq`), so a fresh seed always hands out the next ids that the examples in `docs/api/` expect.

**Transactions and locks.** Everything that holds or moves a slot — confirming a deposit, proposing, creating and changing a booking — first takes `pg_advisory_xact_lock(42)` (`scheduling.lockSchedule`), then locks the booking or conversation row `FOR UPDATE`, always in that order, so two requests cannot take the same people or room and cannot deadlock. Two payment starts for one booking and kind meet the `payments_one_pending` index: one gets `200`, the other `409`. Staff job updates lock `FOR UPDATE OF j, b`. Reminder sending claims rows with `FOR UPDATE SKIP LOCKED`, so two runs never send the same e-mail.

## 5. Rules and checks

Every rule has a test whose name starts with its code; `npm test` in `server/` runs them all. Each check in §5.1 works on its own on a **fresh seed** (seed, start, then send the requests in order); a check that needs a state the seed does not have creates it first through the API. `{{token:<name>}}` is the token from `POST /api/auth/login` with that demo account.

| Rule | Enforced in | Tests (`server/test/`) | Check |
|---|---|---|---|
| R1 Clash check by person and room | `server/src/scheduling/{engine,hours,suggest,routes}.js` | `R1-scheduling.test.js` (`R1 Mai at 09:00 names the busy range and suggests 13:00 makeup then 14:00 shoot`, `R1 only booked and completed bookings block people and room; touching ranges are free`, …) | §5.1 R1 |
| R2 Booking only after agreement | `server/src/conversations/{service,repo}.js`, `server/src/bookings/service.js` | `R2-conversations-bookings.test.js` (`R2 create requires agreement and creates GS-1024 once …`, `R2 concurrent creates from one agreed proposal produce one booking and a 409`), `R2-request-revision`, `R2-current-display`, `R2-chat-booking-concurrency` | §5.1 R2 |
| R3 The server decides the money | `server/src/http/money.js`, `server/src/bookings/{service,view}.js`, `server/src/payments/service.js` | `R2-conversations-bookings.test.js` (`R3 booking refuses client money …`, `R3 per-person booking computes totals from headcount …`), `R8-payments.test.js` (`R3 deposit payment computes vnp_Amount on the server and refuses money or scenario fields`) | §5.1 R3 |
| R4 The deposit holds the slot, and only then | `server/src/payments/service.js` (confirm → `checkSlot`), `server/src/jobs/service.js`, `server/src/reminders/service.js` | `R4-deposit-booking.test.js` (`R4 successful deposit on makeup booking (GS-1024) holds slot, creates 3 jobs and 13:00 reminder`, `R4 deposit confirmed after slot was taken keeps booking awaiting deposit …`, `R4 failed deposit creates no jobs and no reminders`) | §5.1 R4 (refusals) and §8 (real gateway) |
| R5 Photo choice | `server/src/fulfilment/{routes,service}.js` | `R5-R6-fulfilment.test.js` (`R5 PUT /api/bookings/:id/selection validates non-empty, unique, in-booking photos and maxEditedPhotos limit`, `R5 selection is locked after full payment, cancelled, completed or before deposit`) | §5.1 R5 |
| R6 Steps in order | `server/src/payments/service.js` (70%), `server/src/fulfilment/service.js` (receive), `server/src/bookings/service.js` (status never set directly, final link) | `R5-R6-fulfilment.test.js` (`R6 remaining payment requires completed shoot job, saved photo selection …`), `R6-receive.test.js`, `R6-booking-payment-integration.test.js`, `R7-booking-changes.test.js` (`R6 R7 final link requires full payment and completed editing …`) | §5.1 R6 |
| R7 Changes and cancellations | `server/src/bookings/{service,repo,locks}.js` | `R7-booking-changes.test.js` (`R7 reschedule rechecks clashes and moves jobs/reminders without changing money`, `R7 cancellation releases people and room but preserves jobs, received money and conversation state`, …) | §5.1 R7 |
| R8 A real payment gateway | `server/src/payments/{vnpay,service,repo,routes}.js` | `R8-payments.test.js` (`R8 confirm rejects missing, forged, wrong TmnCode and wrong amount signatures without changing state`, `R8 confirm is idempotent when the same signed callback arrives twice`, `R8 failed or cancelled gateway result marks payment failed …`, `R8 expired payment confirmed after deadline records received_late …`), `R6-booking-payment-integration.test.js` | §5.1 R8 (refusals) and §8 (real gateway) |
| R9 Reminders | `server/src/reminders/{service,repo,mailer,cli}.js` | `R9-reminders.test.js` (`R9 runDueReminders sends due email with booking code, date, time and room and does not resend on repeat`, `R9 CLI npm run reminders executes one pass against SMTP and exits 0`, `R9 cancelled booking reminder is never sent`, …) | §5.1 R9 |
| S1 No string-built SQL | Every query uses `$1, $2…`; ids pass `server/src/http/ids.js` (`^[A-Za-z0-9_-]{1,64}$`) before any query; `?status=`/`?sort=` are `zod` enums (allow-list); login fields must be strings | `S1-injection.test.js` (login, every `:id`/`:photoId`, `?status=`/`?sort=`; tables unchanged afterwards); `S1 S4 …` in `R1-scheduling`, `R2-conversations-bookings`, `R7-booking-changes` | §5.1 S1 |
| S2 No secrets in code or git | `server/src/config.js` is the only reader of `process.env`; no secret has a default; a missing `JWT_SECRET` stops the server | `S2-secrets.test.js` | §5.1 S2 |
| S3 CORS | `server/src/app.js` (`corsExactOrigin`; no `cors` package) | `S3-cors-default.test.js`, `S3-cors.test.js` | §5.1 S3 |
| S4 Ownership and roles | `server/src/auth/middleware.js` (`requireAuth`, `requireRole`: role only from the token); ownership checks in each module before the body is validated; lists filtered in SQL by the caller | `AUTH-roles.test.js`; `S4 …` in `R5-R6-fulfilment`, `R6-receive`, `R6-booking-payment-integration`, `R8-payments`, `G8-staff-jobs`; `S1 S4 …` in `R1-scheduling`, `R2-conversations-bookings`, `R7-booking-changes`; `S5 an uploaded file opens only for the owner, Admins and assigned Staff …` | §5.1 S4 |
| S5 Uploads | `server/src/uploads/{routes,sniff,storage,repo}.js` | `S5-uploads.test.js` | §6 |

### 5.1. Check requests

#### R1

The answer names Mai and 08:00–12:00 and offers 13:00 make-up then the 14:00 shoot; that slot is free; a booked booking (GS-1001, Tuấn 10:00–12:00, Phòng A) blocks, one in `Chờ cọc 30%` (GS-1003, Tuấn 09:00–10:00, Phòng C) does not.

```http
POST /api/clash-check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","time":"09:00","room":"Phòng B","staff":["Mai","Tuấn"]}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash":true,"reason":"…","suggestions":[{"makeup":"13:00–14:00","makeupArtist":"Mai","shoot":"14:00–16:00","photographer":"Tuấn","room":"Phòng B"},...]}
```

```http
POST /api/clash-check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","makeup":"13:00–14:00","makeupArtist":"Mai","shoot":"14:00–16:00","photographer":"Tuấn","room":"Phòng B"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash":false,...}
```

```http
POST /api/clash-check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-23","shoot":"10:00–11:00","photographer":"Tuấn","room":"Phòng A"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash":true,"reason":"…",...}
```

```http
POST /api/clash-check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-26","shoot":"09:00–10:00","photographer":"Tuấn","room":"Phòng C"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash":false,...}
```

#### R2

Creating GS-1024 before Linh agrees is refused; after she agrees it is created, linked to `conv-linh`, in `Chờ cọc 30%`.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B"}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

```http
POST /api/conversations/conv-linh/agree
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"proposalId":"proposal-linh","decision":"agree"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"Đã chốt lịch","decision":"agree","proposalId":"proposal-linh","proposalStatus":"agreed"}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B"}
```
```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"GS-1024","conversationId":"conv-linh","status":"Chờ cọc 30%",...}
```

#### R3

A price in the body is refused; the server computes 1.800.000đ / 540.000đ / 1.260.000đ from `pkg-premium`; an amount sent to the payment start is refused and the gateway amount is the server's.

```http
POST /api/conversations/conv-linh/agree
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"proposalId":"proposal-linh","decision":"agree"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"Đã chốt lịch","decision":"agree","proposalId":"proposal-linh","proposalStatus":"agreed"}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B","price":1000000}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fields":{"price":"…"}}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B"}
```
```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"GS-1024","total":1800000,"deposit":540000,"remaining":1260000,...}
```

```http
POST /api/bookings/GS-1024/deposit/payment
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"amount":1000}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fields":{"amount":"…"}}}
```

```http
POST /api/bookings/GS-1024/deposit/payment
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"paymentId":"…","gatewayUrl":"…","amount":540000,...}
```

#### R4

The success path needs a result signed by VNPay, so on a fresh seed it is shown by its refusals: the deposit is started, a forged result is refused, and GS-1024 stays `Chờ cọc 30%` with no reminder; Mai's job list has no GS-1024 job. Paying the deposit on the sandbox page (§8) then turns it `Đã đặt lịch` / `Đã cọc 30%`, creates `job-1024-makeup`, `job-1024-photo`, `job-1024-edit` and a reminder at 13:00 on 23/10/2026 (24 hours before the 13:00 make-up). The taken-slot and failed-payment cases are in the R4 tests.

```http
POST /api/conversations/conv-linh/agree
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"proposalId":"proposal-linh","decision":"agree"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"Đã chốt lịch","decision":"agree","proposalId":"proposal-linh","proposalStatus":"agreed"}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B"}
```
```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"GS-1024","status":"Chờ cọc 30%",...}
```

```http
POST /api/bookings/GS-1024/deposit/payment
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"paymentId":"…","gatewayUrl":"…","amount":540000,...}
```

```http
POST /api/bookings/GS-1024/payments/confirm
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"params":{"vnp_TxnRef":"pay000000000000","vnp_Amount":"54000000","vnp_ResponseCode":"00","vnp_SecureHash":"0000"}}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"INVALID_SIGNATURE","message":"…"}}
```

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1024","status":"Chờ cọc 30%","paymentStatus":"Chờ cọc","reminders":[],...}
```

```http
GET /api/staff/jobs
Authorization: Bearer {{token:mai}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[...]}
```

#### R5

Empty, another booking's photo and another customer are refused; customer2 saves two of GS-1001's previews; GS-1002, already fully paid, is locked.

```http
PUT /api/bookings/GS-1001/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"selectedPhotoIds":[]}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fields":{"selectedPhotoIds":"…"}}}
```

```http
PUT /api/bookings/GS-1001/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"selectedPhotoIds":["photo-1002-1"]}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fields":{"selectedPhotoIds":"…"}}}
```

```http
PUT /api/bookings/GS-1001/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"selectedPhotoIds":["photo-1001-1"]}
```
```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…"}}
```

```http
PUT /api/bookings/GS-1001/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"selectedPhotoIds":["photo-1001-1","photo-1001-2"]}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1001","selectedPhotoIds":["photo-1001-1","photo-1001-2"],...}
```

```http
PUT /api/bookings/GS-1002/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"selectedPhotoIds":["photo-1002-1"]}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

#### R6

On GS-1001 the 70% and `receive` are refused before the photo choice and full payment, and a status cannot be set directly; on GS-1002 (fully paid, editing done) `receive` is refused until the Admin adds the file link, then works once and makes the booking `Hoàn thành`; after a photo choice GS-1001's 70% can start (1.260.000đ).

```http
POST /api/bookings/GS-1001/payments/remaining
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

```http
POST /api/bookings/GS-1001/receive
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

```http
POST /api/bookings/GS-1002/receive
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

```http
PATCH /api/bookings/GS-1001
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"status":"Hoàn thành"}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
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
POST /api/bookings/GS-1002/receive
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…"}}
```

```http
PUT /api/bookings/GS-1001/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"selectedPhotoIds":["photo-1001-1"]}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1001",...}
```

```http
POST /api/bookings/GS-1001/payments/remaining
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"paymentId":"…","gatewayUrl":"…","amount":1260000,...}
```

#### R7

Moving GS-1003 (Tuấn) onto GS-1001's booked time and room (23/10, 10:00–12:00, Phòng A) is refused with the reason; a free time is accepted; cancelling GS-1001 frees Tuấn and Phòng A at that time.

```http
PATCH /api/bookings/GS-1003
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-23","shoot":"10:00–11:00","room":"Phòng A"}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…","fields":{...}}}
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
PATCH /api/bookings/GS-1001
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"cancel":true}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1001","status":"Đã hủy",...}
```

```http
POST /api/clash-check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-23","shoot":"10:00–11:00","photographer":"Tuấn","room":"Phòng A"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash":false,...}
```

#### R8

A started deposit, then a forged and an unsigned result: both refused, the booking unchanged. A result sent twice, a cancelled payment and a late one need VNPay's signature: they are in the R8 tests and can be tried with the sandbox (§8).

```http
POST /api/bookings/GS-1003/deposit/payment
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"paymentId":"…","gatewayUrl":"…","amount":207000,...}
```

```http
POST /api/bookings/GS-1003/payments/confirm
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"params":{"vnp_TxnRef":"pay000000000000","vnp_Amount":"20700000","vnp_ResponseCode":"00","vnp_SecureHash":"0000"}}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"INVALID_SIGNATURE","message":"…"}}
```

```http
POST /api/bookings/GS-1003/payments/confirm
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"params":{"vnp_TxnRef":"pay000000000000","vnp_Amount":"20700000","vnp_ResponseCode":"00"}}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"INVALID_SIGNATURE","message":"…"}}
```

```http
GET /api/bookings/GS-1003
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1003","status":"Chờ cọc 30%","paymentStatus":"Chờ cọc",...}
```

#### R9

With Mailpit on `SMTP_HOST`/`SMTP_PORT`, on a fresh seed (`APP_NOW=2026-10-23T14:00:00+07:00`):

```sh
cd server
npm run seed
npm run reminders   # Reminders: 1 sent, 0 failed. — to customer2@gradstudio.test: GS-1001, 23/10/2026, make-up 09:00–10:00, shoot 10:00–12:00, Phòng A
npm run reminders   # Reminders: 0 sent, 0 failed. — nothing is sent twice
```

`GET /api/bookings/GS-1001` as `customer2` then lists the reminder with `emailStatus` `Đã gửi`.

#### S1

```http
GET /api/bookings/GS-1001%27%20OR%20%271%27%3D%271
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fields":{"id":"…"}}}
```

```http
GET /api/bookings?sort=date%3B%20DROP%20TABLE%20bookings
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fields":{"sort":"…"}}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"linh@gradstudio.test","password":"' OR '1'='1"}
```
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"…"}}
```

#### S2

```sh
git log --all --name-only --format= | grep -E '(^|/)(\.env|marking\.env)$'   # no output: no .env file in any commit
grep -rn "process.env" server/src | grep -v "server/src/config.js"           # no output
cd server && node --env-file=.env -e "delete process.env.JWT_SECRET; import('./src/server.js')"
# GradStudio server không khởi động được:
# - JWT_SECRET chưa được đặt (xem server/.env.example).      → exit code 1, nothing listens
```

#### S3

```http
GET /api/catalogue
Origin: http://attacker.example
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"services":[...],"packages":[...],...}
```

The answer has no `Access-Control-Allow-Origin` header (`curl -si -H "Origin: http://attacker.example" http://localhost:3001/api/catalogue | grep -i access-control` prints nothing). With `CORS_ORIGIN=*` the server refuses to start.

#### S4

```http
GET /api/bookings/GS-1001
Authorization: Bearer {{token:linh}}
```
```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…"}}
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

{"error":{"code":"FORBIDDEN","message":"…"}}
```

```http
POST /api/admin/accounts
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"name":"Admin Mới","email":"admin-moi@gradstudio.test","password":"admin-moi-123"}
```
```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…"}}
```

```http
GET /api/bookings/GS-1001/photos/photo-1001-1/file
```
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"…"}}
```

A list returns only what the caller may see: `GET /api/bookings` as `customer2` gives GS-1001, GS-1002, GS-1003 only; `GET /api/staff/jobs` as `staff3` gives only Hà's jobs.

## 6. Uploads

Staff add preview photos with `POST /api/bookings/:id/photos/preview` (multipart `title`, `file`); the customer, every Admin and the assigned staff open them with `GET /api/bookings/:id/photos/:photoId/file`. Contract: `docs/api/05-staff.md`.

- **Who may upload:** only Staff with a job on that booking (a read-only check on `jobs`); other Staff → `403`. The booking must be `Đã đặt lịch`, otherwise `409`.
- **Accepted:** JPEG or PNG, at most `MAX_UPLOAD_BYTES` (10 MB). `multer` keeps the file in memory with `limits.fileSize`; one byte over → `413 PAYLOAD_TOO_LARGE` in the error shape, nothing stored.
- **Type from content:** the first bytes decide (`FF D8 FF` = JPEG, `89 50 4E 47 0D 0A 1A 0A` = PNG). The file name and declared `Content-Type` are ignored, so an HTML page named `photo.jpg` → `400`, nothing stored.
- **Where files go:** the folder `UPLOAD_DIR` (`../uploads`, i.e. `uploads/` at the repository root, outside `server/src/`), under `crypto.randomUUID()` + `.jpg`/`.png` (from the detected type), written with flag `wx`. A client name such as `../../index.js` never reaches a path. The row keeps only this key; a failed insert removes the file.
- **Who may open them:** the booking's customer, every Admin and Staff with a job on it; a token is always required: none → `401`, anyone else (`linh` on `GS-1001`, `staff3` on `GS-1024`) → `403`. Bytes are sent as `image/jpeg` or `image/png` with `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` and `Content-Disposition: inline` — never `text/html`.
- **Front end:** `<img src>` cannot send a token, so `client/src/components/AuthImage.jsx` loads `/api/...` images with `fetch` + `Authorization` and shows a `blob:` URL. Seeded sample photos under `/assets/images/` stay plain static files.

Try it on a fresh seed (staff `tuan` is assigned to `GS-1001`), from the repository root:

```sh
TOKEN=$(curl -s -H "Content-Type: application/json" -d '{"email":"tuan@gradstudio.test","password":"tuan-demo"}' http://localhost:3001/api/auth/login | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -i -H "Authorization: Bearer $TOKEN" -F title=Preview -F "file=@client/public/assets/images/ChanDung.jpg;filename=../../index.js" http://localhost:3001/api/bookings/GS-1001/photos/preview   # 201, url …/photo-2/file
curl -i -H "Authorization: Bearer $TOKEN" -F title=Bad -F "file=@docs/api/fixtures/html-named-photo.jpg;type=image/jpeg" http://localhost:3001/api/bookings/GS-1001/photos/preview   # 400
curl -s -o /dev/null -D - -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/bookings/GS-1001/photos/photo-2/file   # 200 image/jpeg, nosniff
```

## 7. Sign-in

- **Login:** `POST /api/auth/login` `{email, password}`; both must be strings and no other field is accepted (`role` → `400`). A wrong password and an unknown e-mail get the **same** `401`, and an unknown e-mail is still compared against a dummy bcrypt hash so the time is the same.
- **Passwords:** `bcryptjs` (`BCRYPT_ROUNDS`, 10). The `users` table has only `password_hash`; no API answer contains it.
- **Token:** JWT signed **HS256** with `JWT_SECRET`; payload `{sub, role, name, jti}`; `exp` from `JWT_EXPIRES_IN` (8h, at most 24h). Verification pins `algorithms: ['HS256']`, so `alg:none`, another secret, an edited payload or an expired token → `401`.
- **Every request:** `requireAuth` (`server/src/auth/middleware.js`) checks the token, that its `jti` is not revoked, and that the account still exists, is `active` and has the **same role** as in the token. Role decisions (`403`) use only the token, never the query, a header or the body.
- **Logout:** `POST /api/auth/logout` stores the `jti` in `revoked_tokens` until it expires; that token then gets `401` everywhere. Other sessions of the same user keep working.
- **Front end — where the token is kept and why:** in `sessionStorage` (`client/src/auth/AuthContext.jsx`). It is gone when the tab closes and the browser never sends it by itself, so there is no CSRF risk; signing out removes it. Trade-off: script running in the page could read it, so the app relies on React escaping and has no `dangerouslySetInnerHTML`. A `401` on a request made with the current token clears the session and sends the user to `/login` with "Phiên đăng nhập đã hết hạn hoặc không còn hợp lệ. Vui lòng đăng nhập lại."; after signing in they return to the page they were on (also after the server restarts with another `JWT_SECRET`).

## 8. Payments and reminders

### Gateway

- **Gateway:** VNPay, **sandbox** only. Hosts the server and the browser reach: `sandbox.vnpaytest.vn` (payment page `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`). The server itself never calls VNPay: it signs the payment URL and verifies the signed result.
- **Test card:** bank **NCB**, card number `9704198526191432198`, holder `NGUYEN VAN A`, issue date `07/15`, OTP `123456`.
- **Credentials:** `VNP_TMN_CODE` and `VNP_HASH_SECRET` come only from `marking.env` (git-ignored, in no commit).
- **Starting a payment:** `POST /api/bookings/:id/deposit/payment` (body `{}`) or `POST /api/bookings/:id/payments/remaining` (body `{}` or `{selectedPhotoIds}`). The server reads `deposit` / `remaining_due` from the booking, creates a `payments` row (`vnp_TxnRef` = its id, valid `PAYMENT_TTL_MINUTES` = 15 minutes, also sent as `vnp_ExpireDate`), sets `vnp_Amount = amount × 100`, sorts the parameters and signs them with **HMAC-SHA512** (`VNP_HASH_SECRET`). Money or `scenario` fields in the body → `400`. The 70% needs the photo job `Hoàn thành` and a saved photo choice.
- **How the server confirms a payment — signed result:** VNPay sends the browser back to `VNP_RETURN_URL` (`/thanh-toan/ket-qua`, `client/src/pages/PaymentResultPage.jsx`), which posts every `vnp_*` parameter unchanged to `POST /api/bookings/:id/payments/confirm`. The server (`server/src/payments/service.js`):
  1. recomputes the HMAC-SHA512 over the sorted parameters and compares it with `vnp_SecureHash` (`crypto.timingSafeEqual`), checks `vnp_TmnCode` and that `vnp_Amount` equals the stored amount × 100 — any mismatch or missing part → `400 INVALID_SIGNATURE`, nothing changes;
  2. an already settled payment → `200` with `alreadyProcessed: true`, nothing applied twice;
  3. after `expires_at` → the payment is `Thất bại`; a successful late result is kept as `received_late` (shown to Admins in `lateReceived`, refunded outside the system), the booking is unchanged, `409`;
  4. `vnp_ResponseCode ≠ 00` (cancelled or failed) → payment `Thất bại`, booking unchanged, `200 {result:"failure"}`, a new attempt is allowed;
  5. deposit success → under `lockSchedule`, `checkSlot` again: still free → `Đã đặt lịch` / `Đã cọc 30%`, jobs and reminder created; taken meanwhile → payment kept, booking stays `Chờ cọc 30%` with `paymentStatus` `Đã nhận cọc, chờ đổi giờ` and a `slotNotice`, `409`;
  6. 70% success → `Đã thanh toán đủ`, remaining 0, photo choice and make-up/photo jobs locked, the edit job unlocked.
- **Tried on the real sandbox (14/12/2026):** deposit of GS-1003 (207.000đ) and 70% of GS-1001 (1.260.000đ) paid with the NCB test card from `http://localhost:4173`; both came back to `/thanh-toan/ket-qua` and the bookings moved as above.

### Reminders

- **When:** created when the deposit is confirmed, at the earliest milestone (make-up, else the shoot) minus the Superadmin's `reminder_hours_before` (24 unless changed), in studio time (+07:00). GS-1024: 13:00 on 23/10/2026. A reschedule supersedes unsent reminders and makes a new one; a cancellation supersedes them; sent ones stay.
- **How they go out:** the command `npm run reminders` (`server/src/reminders/cli.js`) sends, by SMTP (`nodemailer`, `SMTP_*`), every reminder with `email_status = 'Chờ gửi'` and `scheduled_at <= APP_NOW`, then exits. Each e-mail has the booking code, date, times, staff and room. Rows are claimed with `FOR UPDATE SKIP LOCKED`, so a repeat run sends nothing twice. An SMTP error marks the reminder `Gửi lỗi` (no automatic retry); it stays visible in the customer's account. With `REMINDER_INTERVAL_SECONDS` > 0 the server also runs the same pass every N seconds; the default `0` means the command only.

## 9. Product owner decisions

Decisions we rely on (codes B1–B9 are the product-owner answers listed in `docs/pa4/ThongNhatKyThuatPA4.md` §0.2):

| Post | Decision | Link |
|---|---|---|
| B1.1 | The Superadmin lists and creates Admin accounts (no editing or deleting) and changes opening hours and the reminder lead time; the new account's role is always `admin`. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.2, B4.8 | Staff jobs have three statuses (`Chưa bắt đầu`, `Đang làm`, `Hoàn thành`) that may change in any order; jobs of a cancelled or finished booking stay visible but locked. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.3 | Cancelling sets the booking status to `Đã hủy`; people and room are freed, jobs and received money are kept. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.4 | Conversation status changes by itself (request, proposal, agreement, receipt); the Admin never sets it. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.5, B4.7 | A reschedule by the Admin does not need the customer to agree again in the chat. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.6, B6.2 | Extras (make-up, costume rental) have no price of their own; the booking price is the package price. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.10 | Costume rental is only noted on the booking; costumes are not checked for clashes. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.7 | A failed or cancelled payment changes nothing and can be tried again. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B1.8, B8.2 | A deposit that succeeds after the slot was taken is kept as `Đã nhận cọc, chờ đổi giờ`; the booking stays `Chờ cọc 30%` until the Admin moves it. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B2.2 | Cancelling a booking keeps its conversation `Đã chốt lịch`; one conversation has at most one booking. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B2.3 | A declined proposal keeps the conversation `Đang tư vấn`; the Admin may propose again without limit. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B2.5, B3.2, B4.6 | A message sent without choosing a conversation (`current`) goes to the customer's latest open one. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B2.1, B4.9 | The 70% can be paid only after the shoot job is `Hoàn thành` and a photo choice is saved. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B3.1 | Per-person packages get their headcount before the booking is created (from the customer's request or entered by the Admin), checked against the package's range. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B3.3, B4.5 | A new proposal replaces the previous one (kept as `superseded`); only the latest can be agreed. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B4.2, B5 | A started payment is valid 15 minutes, deposit and 70% alike. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B4.4 | Weekdays and weekends have different opening hours. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B4.10 | Paying the 70% locks the photo choice as last saved. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B4.12, B4.13 | A reminder is due when `scheduled_at <= APP_NOW`, late ones are still sent; a changed reminder lead time applies to reminders created afterwards. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B6.1, B7.1 | Reminder wording for GS-1024; a booking without make-up has no make-up step or job. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B7.2 | The 09:00 clash names Mai and her busy range 08:00–12:00. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B8.1, B8.3 | While a payment is pending the customer resumes it (`pendingPayment`) instead of starting another; a result received after the deadline is recorded as late. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |
| B9.1, B9.2 | Staff jobs and a 70% payment in progress do not block each other; payment deadlines use the real clock, not `APP_NOW`. | [PO post](https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/) |

## 10. Not done

- No automatic refund through the gateway: a late successful payment (`received_late`), a deposit received after the slot was taken (`Đã nhận cọc, chờ đổi giờ`) and money of a cancelled booking are shown to the Admin and refunded outside the system.
- A reminder whose e-mail failed (`Gửi lỗi`) is not retried and has no resend button.
- After a booking is created its package, headcount, staff and extras cannot be changed (only times, room, cancellation and the file link); costume clashes are not checked.
- `client/src/pages/TestPaymentPage.jsx` (PA#3's fake gateway) is still in the repository but no route or build uses it.
- The success paths of R4 and R8 can only be produced by VNPay's signature: §5.1 shows them by their refusals, the tests cover them with results signed by the test helper (`server/test/helpers/vnpay.js`), and §8 lists the real sandbox runs.
