# Thanh toán, việc nhân viên, chọn/nhận ảnh và nhắc lịch (PA#4 — Phúc)

Phần này cung cấp nội dung ghép vào `BACKEND.md` **§4** (mô hình dữ liệu phần thanh toán/việc/nhắc lịch/chọn ảnh), **§5** (các hàng quy tắc `R3` phía cổng, `R4`, `R5`, `R6`, `R8`, `R9`, `G8`, `S4` phần Phúc), **§8** (*Payments and reminders*), và **§9–10**; không thay phần auth, catalogue, accounts/settings, uploads hay hội thoại/lịch của Tuấn và Minh.

---

## §4 — Mô hình dữ liệu, giao dịch và hàm dùng chung

| Bảng | Dữ liệu và liên kết | Khóa & bất biến |
|---|---|---|
| `payments` | `id` (`pay` + 12 hex), `booking_id` FK, `kind` (`deposit` \| `remaining`), `amount` (integer VND), `status` (`Chờ thanh toán` \| `Đã thanh toán` \| `Thất bại`), `expires_at` (`created_at + PAYMENT_TTL_MINUTES` theo `realNow()`), `received_late`, `raw_result` (jsonb) | Partial unique index `payments_one_pending` (`booking_id`, `kind`) `WHERE status = 'Chờ thanh toán'`: chặn hai tab khởi tạo song song (`23505` → `409`). Trước mọi kiểm tra đều chuyển lười (lazy expire) các dòng `Chờ thanh toán` quá `expires_at` sang `Thất bại`. |
| `jobs` | `id` (`job-<số>-makeup\|photo\|edit`), `booking_id` FK, `staff_id` FK `users`, `work`, `status` (`Chưa bắt đầu` \| `Đang làm` \| `Hoàn thành`) | `UNIQUE (booking_id, work)`. Tạo khi cọc thành công (tối đa 3 việc; bỏ qua `makeup` nếu booking không có makeup). **Không bao giờ xóa** kể cả khi hủy booking; `uploads/repo.isAssignedStaff` đọc trực tiếp để kiểm quyền upload preview (`S5`). |
| `reminders` | `id` (`rem-<số>-...`), `booking_id` FK, `title`, `scheduled_at` (`timestamptz`), `channel`, `recipient`, `email_status` (`Chờ gửi` \| `Đã gửi` \| `Gửi lỗi`), `sent_at`, `superseded` | Mốc gửi `scheduled_at = studioInstant(day, earliestStart) - reminderHoursBefore` (giờ `+07:00`). Khi đổi lịch, các dòng `Chờ gửi` bị đánh dấu `superseded = true` và giữ nguyên dòng `Đã gửi`; khi hủy booking đánh dấu `superseded = true` và `view.toView` trả `reminders: []`. |
| `booking_selection` | `booking_id` FK, `photo_id` FK `photos` | `PRIMARY KEY (booking_id, photo_id)`. Lưu thay thế toàn bộ danh sách chọn hợp lệ (`1 .. maxEditedPhotos`, thuộc `photos` của đúng `booking_id`); khóa sau khi `paymentStatus === 'Đã thanh toán đủ'`. |

**Khóa đồng thời & hàm dùng chung (`TN §5.2`, giữ nguyên chữ ký):**
- Xác nhận cọc thành công (`payments/service.js`) mở `withTx` → lấy `lockSchedule(db)` (`pg_advisory_xact_lock(42)`) → khóa row booking `FOR UPDATE` → cập nhật `payments` và gọi `scheduling.checkSlot`; mọi luồng giữ/đổi lịch đều lấy `lockSchedule` trước khi khóa booking để tránh deadlock.
- Khởi tạo thanh toán (`startDepositPayment`, `startRemainingPayment`) khóa booking `FOR UPDATE`, kiểm tra trạng thái hợp lệ và dựa vào `payments_one_pending` để chỉ 1 request đồng thời nhận `200`, request thứ hai nhận `409`.
- Cập nhật việc nhân viên (`jobs/service.js`) khóa `FOR UPDATE OF j, b` để đánh giá các khóa trạng thái của booking và `payments`.
- Gửi nhắc lịch (`reminders/repo.js`) dùng `UPDATE reminders … WHERE id IN (SELECT … FOR UPDATE SKIP LOCKED)` trước khi gửi SMTP để nhiều tiến trình chạy song song không gửi trùng e-mail.
- Các hàm dùng chung bàn giao cho Minh/Tuấn: `payments.service.assertNoPendingPayment`, `payments.repo.listForBooking` (trả mảng), `payments.repo.getPendingForBooking`, `payments.repo.listLateForBooking`, `jobs.service.{createForBooking, syncSchedule, lockForBooking}`, `reminders.service.{createFor, rebuildFor, cancelFor, listForBooking, runDueReminders}`.

---

## §5 — Ma trận quy tắc và bằng chứng (phần Phúc)

| Quy tắc | File thực thi | Test HTTP (`server/test/`) | Request mẫu / kiểm tra |
|---|---|---|---|
| **R3** Số tiền gửi cổng | `server/src/payments/{routes,service,vnpay}.js`, `server/src/http/money.js` | `R8-payments.test.js`: `R3 deposit payment computes vnp_Amount on the server and refuses money or scenario fields`; `R5-R6-fulfilment.test.js`: `R6 remaining payment requires completed shoot job, saved photo selection, refuses money/scenario fields and prevents parallel sessions` | `POST /api/bookings/GS-1024/deposit/payment` `{}` → `vnp_Amount=54000000` (`540.000đ × 100`); gửi `{amount: 1000}` hoặc `{scenario: "success"}` → `400 VALIDATION_ERROR`. |
| **R4** Cọc giữ chỗ, kiểm lại, tạo việc & nhắc | `server/src/payments/service.js`, `server/src/jobs/service.js`, `server/src/reminders/service.js` | `R4-deposit-booking.test.js` (4 test); `R6-booking-payment-integration.test.js`: `R4 received deposit awaiting reschedule has a notice until the slot is resolved` | Cọc `GS-1024` hợp lệ → `200`, `Đã đặt lịch`, tạo `job-1024-{makeup,photo,edit}` và nhắc `13:00` ngày `23/10`; nếu giờ đã bị booking khác chiếm → giữ `Chờ cọc 30%`, `paymentStatus = "Đã nhận cọc, chờ đổi giờ"`, `slotNotice`, trả `409`. |
| **R5** Chọn ảnh preview | `server/src/fulfilment/{routes,service}.js` | `R5-R6-fulfilment.test.js` (2 test `R5 ...`) | `PUT /api/bookings/GS-1001/selection` với `[]`, trùng id, `31` ảnh (> `maxEditedPhotos`) hoặc id của booking khác → `400`; hợp lệ → `200` (cho phép lưu nhiều lần tới trước khi trả đủ 70%); booking `GS-1002` đã trả đủ hoặc hủy → `409`. |
| **R6** Đúng thứ tự bước (`70%`, `receive`) | `server/src/payments/{routes,service}.js`, `server/src/fulfilment/{routes,service}.js` | `R5-R6-fulfilment.test.js` (2 test `R6 ...`); `R6-booking-payment-integration.test.js` (4 test `R6 ...`); `R6-receive.test.js` (5 test `R6 ...`) | `POST /api/bookings/GS-1001/payments/remaining` khi việc `Chụp ảnh` chưa `Hoàn thành` hoặc chưa chọn ảnh → `409`; đủ điều kiện → `200`, confirm 70% đặt `remaining=0`, khóa chọn ảnh & mở khóa việc chỉnh ảnh. `POST /api/bookings/GS-1002/receive` chỉ thành công khi đủ tiền + có `finalFileLink` → `booking` và `conversation` cùng sang `Hoàn thành` (rollback nếu lỗi). |
| **R8** Xác minh cổng VNPay sandbox | `server/src/payments/{vnpay,service,repo,routes}.js`, `server/test/helpers/vnpay.js` | `R8-payments.test.js` (6 test `R8 ...`); `R6-booking-payment-integration.test.js` (4 test `R8 ...`) | `POST /api/bookings/:id/payments/confirm` với chữ ký giả/thiếu/sai `vnp_TmnCode`/sai `vnp_Amount` → `400 INVALID_SIGNATURE`; gửi lặp chữ ký hợp lệ → `200 alreadyProcessed: true` không đổi số liệu lần 2; hủy (`vnp_ResponseCode=24`) → `200 failure`, cho tạo khoản mới; xác nhận sau `expires_at` → `409`, `received_late=true` hiện ở `lateReceived` (Admin). |
| **R9** E-mail nhắc lịch & CLI | `server/src/reminders/{service,repo,mailer,cli}.js` | `R9-reminders.test.js` (6 test `R9 ...`) | `cd server; npm run reminders` trên seed mới → gửi 1 thư tới `customer2@gradstudio.test` có mã `GS-1001`, ngày `23/10/2026`, giờ `makeup 09:00–10:00`/`chụp 10:00–12:00`, `Phòng A`; chạy lại lần 2 → `0 sent`; booking hủy không gửi; lỗi SMTP ghi `Gửi lỗi` và giữ nhắc trong tài khoản. |
| **G8** Việc nhân viên & khóa | `server/src/jobs/{routes,service,repo}.js` | `G8-staff-jobs.test.js` (3 test `G8 ...`) | `GET /api/staff/jobs` trả đúng việc của nhân viên gọi kèm `bookingStatus`, `locked`, `lockReason`; `PATCH /api/staff/jobs/:id` cho chuyển tự do giữa `Chưa bắt đầu`, `Đang làm`, `Hoàn thành`; khóa việc `Chỉnh ảnh` trước khi trả đủ 70% hoặc sau khi gắn `finalFileLink`, khóa mọi việc khi hủy/hoàn thành (`409`). |
| **S4** Quyền sở hữu (phần Phúc) | `server/src/payments/routes.js`, `fulfilment/routes.js`, `jobs/routes.js` | `R5-R6-fulfilment.test.js`, `R6-booking-payment-integration.test.js`, `R6-receive.test.js`, `R8-payments.test.js`, `G8-staff-jobs.test.js` (các test `S4 ...`) | `linh` chạm thanh toán/chọn ảnh/nhận ảnh của `customer2` → `403`; `staff3` sửa việc `GS-1001` của `tuan` → `403`; chỉ chủ booking thấy `pendingPayment`, chỉ Admin thấy `lateReceived`. |

---

## §8 — Payments and reminders

### 8.1. Cổng thanh toán VNPay sandbox
- **Cấu hình môi trường:**
  - `VNP_URL=https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` (host sandbox VNPay cấp khi đăng ký merchant test).
  - `VNP_RETURN_URL=http://localhost:4173/thanh-toan/ket-qua` (khớp bản build `vite preview` cổng `4173`).
  - `VNP_TMN_CODE` và `VNP_HASH_SECRET` truyền qua môi trường / `marking.env` (file bí mật được `.gitignore` bỏ qua, không có trong mã nguồn hay lịch sử git).
  - `PAYMENT_TTL_MINUTES=15`: hạn mỗi giao dịch được đồng bộ từ `expires_at = realNow() + 15 phút` sang `vnp_ExpireDate` của VNPay.
  - **Thẻ thử nghiệm sandbox VNPay:** Ngân hàng **NCB**, số thẻ `9704198526191432198`, tên chủ thẻ `NGUYEN VAN A`, ngày phát hành `07/15`, OTP `123456`.
- **Khởi tạo & ký (`server/src/payments/vnpay.js`, `service.js`):**
  - `POST /api/bookings/:id/deposit/payment` (body `{}`) và `POST /api/bookings/:id/payments/remaining` (body `{}` hoặc `{ selectedPhotoIds }`): server tự đọc `deposit` / `remaining_due` từ `bookings`, đặt `vnp_TxnRef = payments.id`, `vnp_Amount = amount × 100`, sắp xếp tham số theo bảng chữ cái và ký **HMAC-SHA512** bằng `VNP_HASH_SECRET`. Các trường tiền (`amount`, `price`, …) hoặc `scenario` trong body bị từ chối với `400 VALIDATION_ERROR`.
  - Hai yêu cầu tạo giao dịch đồng thời cùng booking + loại bị chặn bởi partial unique index `payments_one_pending` (`409`).
- **Xác minh kết quả (`POST /api/bookings/:id/payments/confirm`):**
  - Client tại trang `/thanh-toan/ket-qua` (`client/src/pages/PaymentResultPage.jsx`) gửi nguyên bộ query `vnp_*` lên server; không còn cổng giả `TestPaymentPage.jsx` trong router/build.
  - Thứ tự kiểm tra tại server (`payments/service.js`):
    1. Kiểm chữ ký `vnp_SecureHash` bằng `crypto.timingSafeEqual` (HMAC-SHA512 với `VNP_HASH_SECRET`), kiểm `vnp_TmnCode` và đối chiếu `vnp_Amount === payment.amount * 100`. Sai/thiếu bất kỳ thành phần nào → `400 INVALID_SIGNATURE`, **không đổi dữ liệu**.
    2. Khoản đã `Đã thanh toán` hoặc `Thất bại` → `200 { alreadyProcessed: true }` (idempotent).
    3. Quá hạn `realNow() > payment.expires_at` → đánh dấu `Thất bại`; nếu cổng báo `vnp_ResponseCode === '00'` thì ghi `received_late = true` (Admin xem trong `lateReceived` để hoàn tiền ngoài hệ thống), booking giữ nguyên và trả `409`.
    4. Trong hạn nhưng cổng báo hủy/thất bại (`vnp_ResponseCode !== '00'`) → khoản `Thất bại`, booking giữ nguyên, trả `200 { result: 'failure' }` và cho phép tạo giao dịch mới.
    5. Cọc thành công trong hạn → `lockSchedule` + `checkSlot`: nếu còn trống thì chuyển `Đã đặt lịch` / `Đã cọc 30%`, tạo việc (`jobs`) và nhắc lịch (`reminders`); nếu lịch đã bị booking khác chiếm thì vẫn ghi khoản `Đã thanh toán`, đặt `paymentStatus = 'Đã nhận cọc, chờ đổi giờ'`, trả `409` kèm `slotNotice`.
    6. Thanh toán 70% thành công trong hạn → đặt `paymentStatus = 'Đã thanh toán đủ'`, `remaining_due = 0`, khóa chọn ảnh và khóa việc `Make-up`/`Chụp ảnh`, đồng thời mở khóa việc `Chỉnh ảnh`.

### 8.2. E-mail nhắc lịch
- **Tính lịch nhắc:** tạo khi xác nhận cọc thành công tại `scheduled_at = studioInstant(day, earliestStart) - reminderHoursBefore` (mặc định 24 giờ; múi giờ `+07:00`). Nội dung dùng chung cho e-mail và `booking.reminders[]` gồm mã booking, ngày, mốc giờ sớm nhất, nhân sự và phòng.
- **Chạy thủ công / tự động:**
  ```sh
  cd server
  npm run seed
  npm run reminders     # gửi mọi nhắc có email_status = 'Chờ gửi' và scheduled_at <= APP_NOW (appNow())
  npm run reminders     # chạy lặp: 0 sent (FOR UPDATE SKIP LOCKED chống gửi trùng)
  ```
  Nếu `REMINDER_INTERVAL_SECONDS > 0`, `server.js` bật vòng lặp định kỳ gọi `runDueReminders()`. Dùng Mailpit (`SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025`, hộp thư `http://localhost:8025`) để kiểm tra nội dung e-mail thực tế.

### 8.3. Kiểm chứng thực tế trên máy tích hợp (14/12/2026)
- **Tự động:** `cd server; npm ci --ignore-scripts`; `npm test` trên `gradstudio_test` → **111/111 PASS** (0 fail, 0 skip); `node tools/contract-check.mjs --only 05-staff.md` (trên seed mới) → **18/18 PASS**; `node tools/contract-check.mjs --only 07-payments.md` (trên seed mới) → **19/19 PASS**; `cd client; npm run lint` → 0 errors (1 warning cũ `resultFor`), `npm run build` → 61 modules.
- **Mailpit (R9):** `npm run reminders` lần 1 → `Reminders: 1 sent, 0 failed.` (Mailpit nhận 1 thư tới `customer2@gradstudio.test` về `GS-1001` ngày `23/10/2026` tại `Phòng A`); lần 2 → `Reminders: 0 sent, 0 failed.`.
- **VNPay sandbox thật (`http://localhost:4173` + `http://localhost:3001` + `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`):**
  1. **Cọc 30% `GS-1003` (`pay09bdb8f7bf0d`, `207.000đ`):** thanh toán thẻ NCB trên VNPay sandbox → trang `/thanh-toan/ket-qua` xác nhận thành công, DB cập nhật `GS-1003` thành `Đã đặt lịch` / `Đã cọc 30%`, `remaining_due = 483000`, tạo `job-1003-photo`, `job-1003-edit` và `rem-1003-24h` (`2026-10-25 02:00:00+00`, tức `09:00 +07:00` ngày `25/10`).
  2. **Việc nhân viên (`tuan`) trên `/staff`:** cập nhật `job-1001-photo` sang `Hoàn thành` (`job-1001-edit` hiển thị đúng lý do khóa trước khi trả 70%).
  3. **Thanh toán 70% `GS-1001` (`pay09482a835772`, `1.260.000đ`):** chọn `photo-1001-1`, `photo-1001-2` → thanh toán thẻ NCB trên VNPay sandbox → `/thanh-toan/ket-qua` xác nhận thành công, DB cập nhật `GS-1001` thành `Đã thanh toán đủ`, `remaining_due = 0`, giữ `booking_selection` và mở khóa `job-1001-edit`.

---

## §9–10 — Quyết định PO và giới hạn (Not done)

- **Quyết định PO đã áp dụng:** B1.2 & B4.8 (3 trạng thái việc, chuyển tự do, khóa khi booking hủy/hoàn thành), B1.7 (thanh toán thất bại giữ nguyên booking và cho thử lại), B1.8 & B8.2 (nhận cọc khi lịch bị chiếm → `Đã nhận cọc, chờ đổi giờ`), B2.1 & B4.9 (trả 70% yêu cầu chụp ảnh `Hoàn thành` + có chọn ảnh), B4.2 & B5 (TTL 15 phút đồng nhất cho cả cọc và 70%), B4.10 (khóa danh sách ảnh ở bản lưu gần nhất khi trả 70%), B4.12 & B4.13 (nhắc lịch đến hạn khi `scheduled_at <= appNow()`, không bỏ qua nhắc trễ, cấu hình `reminderHoursBefore` chỉ áp cho nhắc tạo sau), B6.1 & B7.1 (mẫu nội dung nhắc và booking không có makeup), B8.1 & B8.3 (tiếp tục giao dịch đang chờ `pendingPayment`, ghi nhận `received_late`), B9.1 & B9.2 (ràng buộc giữa việc nhân viên và phiên 70% còn hạn; hạn tính theo `realNow()`).
- **Không làm / ngoài phạm vi PA#4 (`TN §2.6, §2.8`):**
  - Không hoàn tiền tự động qua API cổng khi giao dịch nhận sau hạn (`received_late`), cọc xong bị trùng lịch (`Đã nhận cọc, chờ đổi giờ`) hoặc Admin hủy booking đã thu tiền — xử lý hoàn tiền ngoài hệ thống.
  - Không tự gửi lại (retry) hoặc thêm nút gửi lại khi e-mail nhắc lịch rơi vào trạng thái `Gửi lỗi`.
  - File `client/src/pages/TestPaymentPage.jsx` giữ nguyên trên đĩa để không làm thay đổi cấu trúc PA#3 trước khi đưa vào báo cáo cleanup (`AGENTS.md`), nhưng đã gỡ khỏi `App.jsx` và bundle build chính thức.
