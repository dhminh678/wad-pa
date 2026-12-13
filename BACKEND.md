# BACKEND.md — GradStudio PA#4 (Back end in Express)

> Bản đang viết. Mục 1–4, 6, 7 và các hàng S của mục 5 đã viết (Tuấn); R1–R9 và mục 8–10 ghép từ `docs/pa4/fragments/*.md` ở Ngày 6–7 (PhanCongPA4 T12).

## 1. Team

| Họ tên | MSSV |
|---|---|
| Nguyễn Anh Tuấn | 23120184 |
| Lê Công Phúc | 23120330 |
| Đặng Hồng Minh | 24120090 |

## 2. How to run it

Database: **PostgreSQL 17** (any empty database reachable through `DATABASE_URL`). Node.js 22.

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env      # set DATABASE_URL (empty database) and a long random JWT_SECRET
npm run seed              # drop + create the schema, load the demo data (same state every time)
npm start                 # http://localhost:3001/api
npm test                  # offline; WIPES and reseeds the database in DATABASE_URL — use an empty test database
```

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
| `PAYMENT_TTL_MINUTES` | Minutes a started payment stays valid (15) |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET` | VNPay sandbox credentials (from `marking.env`) |
| `VNP_URL` | VNPay sandbox payment page |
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

## 4. Data model

PostgreSQL 17, one file: `server/src/db/schema.sql` (`npm run seed` drops the `public` schema, runs it, then loads `server/src/db/seedData.js`). Times of day are stored as **minutes after midnight** (`smallint`) and days as `date`, in studio time (UTC+7); money is whole **VND** in `integer`.

| Table | Holds | Notes |
|---|---|---|
| `users` | Every account: customer, admin, staff, superadmin | `email` and display `name` unique; only `password_hash` (bcryptjs), no readable password; `skills` for staff; `active=false` makes old tokens stop working |
| `revoked_tokens` | `jti` of signed-out tokens until they expire | Checked on every authenticated request |
| `settings` | Exactly one row (`id = 1`): weekday and weekend opening/closing, `reminder_hours_before` | Read by scheduling and reminders through `admin/repo.getSettings` |
| `rooms`, `staff_unavailability` | Studio rooms; staff busy time outside bookings | Used by the clash check (R1) |
| `services`, `packages`, `extras`, `reviews`, `sample_photos` | The public catalogue | Read from the database, ordered by the added `position` column; `packages.pricing` is `fixed` or `per_person` (with `min_headcount`/`max_headcount`) |
| `conversations`, `messages`, `proposals` | Chat with a customer and the times the studio proposes | A booking can only come from an `agreed` proposal (R2) |
| `bookings` | One per conversation (`conversation_id UNIQUE`); id `GS-<n>` from `booking_seq` | `total`, `deposit`, `remaining_due` are computed by the server (R3); `status` and `payment_status` change only in service code |
| `photos`, `booking_selection` | Preview photos of a booking and the customer's chosen ones | `storage_key` = server-made file name of an upload; `NULL` for seeded static images |
| `payments` | VNPay attempts (`deposit` / `remaining`) with status, deadline and raw result | Partial unique index `payments_one_pending`: at most one pending payment per booking and kind |
| `jobs` | Make-up / photo / edit work for staff, created when the deposit is confirmed | `UNIQUE (booking_id, work)`; also decides which staff may upload previews (S5) |
| `reminders` | Reminder e-mails with `scheduled_at` and `email_status` | `superseded` marks unsent reminders replaced after a reschedule |

Server-made ids come from sequences (`conv_seq`, `msg_seq`, `photo_seq`, `admin_seq`, `booking_seq`), so a fresh seed always hands out the next ids that the examples in `docs/api/` expect.

## 5. Rules and checks

Every rule has a test whose name starts with its code (`server/test/<code>-*.test.js`); `npm test` in `server/` runs them all.

| Rule | Enforced in | Tests | How to check by hand |
|---|---|---|---|
| R1–R9 | _Ngày 6: ghép từ fragment của Phúc và Minh._ | | |
| S1 No string-built SQL | Every query uses `$1, $2…`; ids pass `server/src/http/ids.js` (`^[A-Za-z0-9_-]{1,64}$`) before any query; `?status=`/`?sort=` are `zod` enums (allow-list); login fields must be strings (`zod`) | `S1-injection.test.js` (login, every `:id`/`:photoId`, `?status=`/`?sort=`; tables unchanged afterwards); also `S1 S4 …` in `R1-scheduling`, `R2-conversations-bookings`, `R7-booking-changes` | `curl -i "http://localhost:3001/api/bookings/GS-1001%27%20OR%20%271%27%3D%271" -H "Authorization: Bearer <token of customer2>"` → `400 VALIDATION_ERROR`; `grep -rn '${' server/src` shows no SQL |
| S2 No secrets in code or git | `server/src/config.js` is the only reader of `process.env`; no secret has a default; a missing `JWT_SECRET` stops the server | `S2-secrets.test.js` | `git log --all --name-only --format=` lists no `.env` or `marking.env`; `server/.env.example` has empty secrets |
| S3 CORS | `server/src/app.js` (`corsExactOrigin`; no `cors` package) | `S3-cors-default.test.js`, `S3-cors.test.js` | `curl -i -H "Origin: http://attacker.example" http://localhost:3001/api/catalogue` has no `Access-Control-Allow-Origin` |
| S4 Ownership and roles | `server/src/auth/middleware.js` (`requireAuth`, `requireRole`: role only from the token); ownership checks in each module, lists filtered in SQL | `AUTH-roles.test.js`, `S5-uploads.test.js` (preview files); _ma trận booking/hội thoại/việc ở T7_ | `curl -i -H "Authorization: Bearer <token of thao>" http://localhost:3001/api/admin/accounts` → `403` |
| S5 Uploads | `server/src/uploads/{routes,sniff,storage,repo}.js` | `S5-uploads.test.js` | §6 |

## 6. Uploads

Staff add preview photos with `POST /api/bookings/:id/photos/preview` (multipart `title`, `file`); the customer, every Admin and the assigned staff open them with `GET /api/bookings/:id/photos/:photoId/file`. Contract: `docs/api/05-staff.md`.

- **Who may upload:** only Staff with a job on that booking (a read-only check on `jobs`); other Staff → `403`. The booking must be `Đã đặt lịch`, otherwise `409`.
- **Size:** `multer` keeps the file in memory with `limits.fileSize = MAX_UPLOAD_BYTES` (10 MB). One byte over → `413 PAYLOAD_TOO_LARGE` in the error shape, nothing stored.
- **Type from content:** the first bytes decide (`FF D8 FF` = JPEG, `89 50 4E 47 0D 0A 1A 0A` = PNG). The file name and declared `Content-Type` are ignored, so an HTML page named `photo.jpg` → `400`, nothing stored.
- **Stored name:** `crypto.randomUUID()` + `.jpg`/`.png` (from the detected type) inside `UPLOAD_DIR`, written with flag `wx`. A client name such as `../../index.js` never reaches a path. The row keeps only this key; a failed insert removes the file.
- **Serving:** bytes are sent as `image/jpeg` or `image/png` (from the stored type) with `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` and `Content-Disposition: inline` — never `text/html`. A token is always required: none → `401`, someone else's booking (`linh` on `GS-1001`) → `403`.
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
- **Front end:** the token is kept in `sessionStorage` (`client/src/auth/AuthContext.jsx`): it is gone when the tab closes and the browser never sends it by itself, so there is no CSRF risk. Trade-off: script running in the page could read it, so the app relies on React escaping and has no `dangerouslySetInnerHTML`. Any `401` on a request made with the token clears the session and sends the user to `/login` with "Phiên đăng nhập đã hết hạn hoặc không còn hợp lệ. Vui lòng đăng nhập lại."; after signing in they return to the page they were on.

## 8. Payments and reminders

_Phúc — fragment `docs/pa4/fragments/phuc.md`._

## 9. Product owner decisions

_Ngày 6: dẫn link các bài PO (B1–B9) theo `docs/pa4/ThongNhatKyThuatPA4.md` §0.2._

## 10. Not done

_Ngày 6–7._
