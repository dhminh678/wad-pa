# CHANGELOG nội bộ PA#4

Mỗi dòng: ngày · ai · đổi gì · vì sao (PhanCongPA4 §6). Đọc trước khi viết test/code nối vào khung.

## 10/12/2026 — Tuấn (Ngày 1)

- **Khung server đã có** (`chore(server): scaffold`, `8810b35`). Chạy được: `npm test`, `npm run seed`, `npm start`, `npm run reminders` trong `server/`.
- **`requireAuth` gắn sẵn ở `app.js`** cho mọi prefix cần đăng nhập (`/api/admin`, `/api/conversations`, `/api/clash-check`, `/api/staff`, `/api/bookings`). Trong router của mình **chỉ thêm `requireRole(...)`** theo từng route; không cần (và đừng) gọi lại `requireAuth`.
- **Mount path cố định** (không sửa `app.js`): conversations → `/api/conversations` (định nghĩa `router.get('/')`, `router.post('/:id/messages')`…); scheduling → `/api/clash-check` (`router.post('/')`); jobs → `/api/staff` (`router.get('/jobs')`, `router.patch('/jobs/:id')`); bookings, payments, fulfilment, uploads cùng mount `/api/bookings` theo thứ tự đó (`router.post('/')`, `router.get('/:id')`, `router.post('/:id/deposit/payment')`…).
- **Hàm dùng chung đã có ở dạng stub đúng chữ ký TN §5.2**: `scheduling/engine.checkSlot` → `{ok:true}`, `scheduling/hours.checkOpeningHours` → `{ok:true}`, `bookings/repo.{getById,setState}` (bản tối thiểu chạy thật), `bookings/view.toView` (trường PA#3), `payments/repo.listForBooking` → `[]`, `payments/service.assertNoPendingPayment` (không ném), `jobs/service.{createForBooking,syncSchedule,lockForBooking}`, `reminders/service.{createFor,rebuildFor,cancelFor,listForBooking,runDueReminders}`. Chủ module thay thân hàm, **giữ chữ ký**.
- **Tiện ích chung**: `http/validate.js` (`validate({ body, query, params })`, dùng `z.strictObject`, kết quả ở `req.valid`; trường tiền trong body tự bị `400`), `http/errors.js` (`badRequest`, `conflict`, `notFound`, `forbidden`, `invalidSignature`, `payloadTooLarge`), `http/ids.js` (`checkIds('id')`), `http/money.js` (`packageTotal`, `splitTotal`, `toGatewayAmount`), `http/timeRange.js` (`parseRange`, `formatRange`, `overlaps`, `toMinutes`, `toHHMM`, `isValidDate`), `clock.js` (`realNow`, `appNow`, `studioInstant`, `isWeekend`), `db/tx.js` (`withTx`, `lockSchedule`), `admin/repo.getSettings(db)` (giờ mở cửa ngày thường/cuối tuần dạng `HH:MM` và phút).
- **`test/helpers.js`** đúng TN §8.2, thêm: `startApp({ env })` để đặt biến riêng cho file test (vd. `SMTP_PORT` của SMTP giả) — chỉ có tác dụng ở lần `startApp()` đầu của file; `client(app, token).send(method, path, { raw, headers })` để gửi body thô (JSON hỏng); `postForm(path, { title, file: { data, filename, type } })`. `JWT_SECRET`, `VNP_HASH_SECRET` (chữ hoa hex) sinh ngẫu nhiên trong helper; `VNP_TMN_CODE=GSTEST01`; `UPLOAD_DIR` là thư mục tạm.
- **`npm test` xóa sạch DB trong `DATABASE_URL`.** Chạy test trên DB riêng: PowerShell `$env:DATABASE_URL='postgres://…/gradstudio_test'; npm test` (biến môi trường thắng giá trị trong `.env`).
- **Seed (TN §7) — các điểm nhóm tự quyết, cần biết khi viết ví dụ/test:**
  - `proposals.makeup_artist` / `photographer` lưu **tên hiển thị** (`Mai`, `Tuấn`, `Hà`), không phải user id; `bookings.*_id` lưu user id.
  - `GS-1001`: Mai (makeup 09:00–10:00) + Tuấn (chụp 10:00–12:00, chỉnh) tại Phòng A, 23/10 (T6); 3 preview `photo-1001-1..3`; nhắc `rem-1001-24h` `Chờ gửi` lúc 09:00 22/10 (đến hạn với `APP_NOW`).
  - `GS-1002`: gói `pkg-graduation-group` (2.600.000đ, không makeup), **Hà (`staff3`)** chụp + chỉnh, Phòng C, 17/10 09:00–12:00; đã trả đủ (`pay100200000001`, `pay100200000002`), chọn `photo-1002-1`, `photo-1002-2`; việc chụp + chỉnh `Hoàn thành`; nhắc `rem-1002-24h` `Đã gửi`; chưa có link.
  - `GS-1003`: gói `pkg-portrait-basic` (690.000đ → cọc 207.000đ), Tuấn, Phòng C, 26/10 09:00–10:00, `Chờ cọc 30%`, chưa có việc/nhắc/thanh toán.
  - Hội thoại của customer2: `conv-1001/1002/1003` (`Đã chốt lịch`), đề xuất `proposal-1001/1002/1003` (`agreed`); tin nhắn seed dùng id riêng `msg-100x-n`. `conv-linh` chỉ có `msg-1` (khớp ví dụ `03-chat.md`).
  - Ảnh mẫu catalogue có id `sample-…` (không trùng `photo-…`).
- **`tools/contract-check.mjs`** đọc demo accounts từ `BACKEND.md` trước (rồi mới `docs/pa3/FRONTEND.md`), nên `{{token:customer2}}`, `{{token:staff3}}` dùng được trong ví dụ.
- **Local DB của Tuấn**: container Docker `gradstudio-pg17` (`postgres:17`, cổng `127.0.0.1:55432`, DB `gradstudio` và `gradstudio_test`); thông tin đăng nhập chỉ nằm trong `server/.env` (không commit).

## Sắp xếp lại repo (10/12/2026, Tuấn)

- File PA#2/PA#3 ở gốc đã dời bằng `git mv` (không xóa): prototype `index.html`, `studio.html`, `booking.html`, `styles.css` → `docs/pa2/prototype/`; `checks/`, `screenshots/` → `docs/pa2/`; `FRONTEND.md`, `SELF_ASSESSMENT_REPORT.md` PA#3 và README cũ → `docs/pa3/`.
- Gốc có `README.md` mới (PA#4) và khung `SELF_ASSESSMENT_REPORT.md` PA#4. `server/`, `client/src`, `mock/`, `docs/api/` **không đổi** — sau `git pull` không cần sửa gì trong phần việc của mình.
- Muốn đọc hướng dẫn chạy mock/script hồi quy PA#3: `docs/pa3/README-goc-PA3.md`.

## 10/12/2026 — Tuấn (làm sớm giai đoạn A: T4–T8 phần của Tuấn)

- **Endpoint mới dùng được:** `GET /api/catalogue` (đọc DB), `GET/POST /api/admin/accounts`, `GET/PUT /api/admin/settings` (có `weekendOpeningTime`/`weekendClosingTime`; thiếu khi PUT = giữ nguyên), `POST /api/bookings/:id/photos/preview`, `GET /api/bookings/:id/photos/:photoId/file`. CORS theo `CORS_ORIGIN` đã bật trong `app.js`.
- **Schema thêm cột `position`** (`services`, `packages`, `extras`, `reviews`, `sample_photos`) để catalogue giữ đúng thứ tự contract. Không đổi tên cột cũ. **Chạy lại `npm run seed`** sau khi pull.
- **`validate({ body, query, params, message })`**: thêm tùy chọn `message` cho câu 400 chung của endpoint (mặc định vẫn như cũ).
- **Phúc:** upload kiểm "nhân viên được gán" bằng một câu `SELECT 1 FROM jobs WHERE booking_id=$1 AND staff_id=$2` **chỉ đọc** trong `uploads/repo.isAssignedStaff`. Upload chỉ nhận booking `Đã đặt lịch`. Nếu Phúc đổi cột `jobs` hoặc muốn tự cung cấp `jobs/repo.isAssigned`, báo Tuấn để đổi một dòng gọi.
- **Phúc, Minh — ảnh upload phải hiện bằng `AuthImage`:** `import AuthImage from '../components/AuthImage.jsx'` rồi `<AuthImage src={photo.url} alt={photo.title} className="…" />`. Link `/api/...` được tải kèm token; `/assets/...` vẫn là `<img>` thường. `<img src="/api/...">` sẽ luôn `401`. Chỗ cần đổi: `BookingPhotoGallery.jsx` (dòng `<img src={photo.url || …}>`) và danh sách "Ảnh vừa tải lên" trong `StaffPage.jsx` (hiện dùng `localUrl`).
- **Client:** request qua `useAuth().request` mà gặp `401` thì phiên bị xóa và người dùng về `/login` kèm thông báo, sau đó quay lại trang cũ. Có thêm `describeApiError(error)` trong `api/apiClient.js` (câu của server + lý do từng trường) cho chỗ chỉ hiện một dòng lỗi.
- **`VNP_URL` mẫu** trong `config.js`, `.env.example`, `test/helpers.js` và TN §1.3 đã đổi sang `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` (theo e-mail VNPay của Phúc).
- **`tools/contract-check.mjs --only <file>`**: file không có ví dụ đăng nhập nay mượn ví dụ `POST …/login` của file khác, nên `{{token:…}}` chạy được khi kiểm từng file.
- **Còn chờ:** route `/thanh-toan/ket-qua` và gỡ `/payments/test/:id` trong `App.jsx` khi Phúc push `client/src/pages/PaymentResultPage.jsx` (export default).

## 10/12/2026 — Phúc (Mở khóa Ngày 2)

- **Các hàm dùng chung TN §5.2 đã triển khai thật (giữ nguyên chữ ký, mở khóa Minh làm R7 và `bookings/view.js`):**
  - `payments/service.assertNoPendingPayment(db, bookingId)`: tự động chuyển khoản quá hạn sang `Thất bại` rồi kiểm tra nếu còn khoản `Chờ thanh toán` chưa hết hạn thì ném `409` `"Khách đang thanh toán đến HH:MM."`.
  - `payments/repo.listForBooking(db, bookingId, { viewer })`: trả `[{ id, kind, amount, status, expiresAt }]` (thêm `receivedLate`, `receivedAt` nếu `viewer.role === 'admin'`). Ngoài ra cung cấp `payments/repo.getPendingForBooking(db, bookingId)` (trả `{ paymentId, kind, amount, expiresAt, gatewayUrl } | null` để `view.js` dựng `pendingPayment`) và `payments/repo.listLateForBooking(db, bookingId)` (để `view.js` dựng `lateReceived`).
  - `jobs/service.{createForBooking,syncSchedule,lockForBooking}`: tạo tối đa 3 việc `job-<num>-makeup|photo|edit` (`Chưa bắt đầu`), đồng bộ `staff_id` theo booking khi đổi lịch (không bao giờ xóa việc).
  - `reminders/service.{createFor,rebuildFor,cancelFor,listForBooking}`: tính mốc `scheduledAt = studioInstant(day, earliest) - reminderHoursBefore`, tạo/cập nhật (đánh dấu `superseded = true` các dòng `Chờ gửi`, giữ dòng `Đã gửi`) và liệt kê nhắc lịch hiển thị cho booking.
- **Lưu ý đang chờ Minh (nhắn qua kênh nhóm):**
  1. `bookings/repo.setState(db, id, { status, paymentStatus })` cần đặt thêm `remaining_due = 0` khi `paymentStatus === 'Đã thanh toán đủ'`.
  2. Thống nhất cách chuyển `conversations.status = 'Hoàn thành'` khi `POST /api/bookings/:id/receive` thành công.
  3. Test R4 ca "lịch bị chiếm sau khi nhận cọc" (`R4-deposit-booking.test.js`) đang đợi Minh giao `scheduling.checkSlot` thật (điểm chờ W2).
- **Host VNPay sandbox mới nhận qua email đăng ký:** `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` (đã cập nhật vào `server/.env` & `marking.env`; nhắc Tuấn cập nhật giá trị mẫu trong `.env.example` / `config.js` nếu cần).
