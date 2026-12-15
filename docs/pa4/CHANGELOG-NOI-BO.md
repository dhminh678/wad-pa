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

## 13/12/2026 — Tuấn (xong N4)

- **Route `/thanh-toan/ket-qua`** đã nối vào `App.jsx` (chỉ khách hàng, qua `ProtectedRoute`); route `/payments/test/:id` và import `TestPaymentPage` đã gỡ nên trang thử không còn trong bản build. File `TestPaymentPage.jsx` vẫn để nguyên (của Phúc).
- **Sửa lỗi đăng nhập xong không quay lại trang cũ** (có từ trước, mọi trang): `LoginRoute` giờ dùng chung `pathAfterLogin()` trong `auth/roles.js` với `LoginPage`. Khách mất phiên khi đang trả tiền sẽ đăng nhập rồi quay về trang kết quả với đủ `vnp_*`.
- **Test `S1-injection.test.js`** phủ login, mọi `:id`/`:photoId` và `?status=`/`?sort=`. **Phúc:** khi thêm `PUT …/selection` và `POST …/payments/remaining`, nhớ `checkIds('id')` như các route khác; Tuấn sẽ thêm hai route này vào test S1.
- **Phúc — hai lỗi tìm thấy khi thử `PaymentResultPage.jsx` (file của Phúc, Tuấn không sửa):**
  1. Ở `npm run dev` (React StrictMode) trang kẹt ở "Đang xác minh chữ ký VNPay" dù `confirm` đã trả lời: lần dọn dẹp effect đặt `active = false`, lần chạy lại thoát sớm vì `confirmedKeyRef` đã có khóa, nên kết quả không bao giờ được set. Gợi ý: không thoát sớm theo `confirmedKeyRef`, hoặc set kết quả bất kể `active` khi key còn khớp.
  2. `BookingPage.jsx` vẫn gửi `{ scenario }` khi bắt đầu cọc (server trả `400`) và dùng `navigate(gatewayUrl)` của React Router cho địa chỉ bên ngoài; cần body `{}` và `window.location.assign(gatewayUrl)`.
- `api/customerEndpoints.js` (của Phúc) còn chú thích nhắc `/payments/test/:id`.

## 11/12/2026 — Tuấn

- **Phúc đã xác nhận (10/12):** `VNP_URL` là `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` (đã sửa ở `1e26488`); upload đọc bảng `jobs` chỉ để kiểm nhân viên được gán, Phúc giữ nguyên cột `booking_id, staff_id, work, status`; trang kết quả thanh toán là `client/src/pages/PaymentResultPage.jsx` (export default), route `/thanh-toan/ket-qua` — Phúc push rồi nhắn Tuấn nối `App.jsx`.
- **Phúc lưu ý — Tuấn đã sửa file của Phúc:** `client/src/components/BookingPhotoGallery.jsx` đổi `<img>` của ảnh preview sang `<AuthImage className="preview-photo-card__image" …>` và `client/src/styles/customerFlow.css` thêm luật cho `.preview-photo-card__media > .auth-image` (giữ khung 3:2 khi đang tải/lỗi). Không đổi gì khác. Khi Phúc sửa Gallery tiếp thì pull trước để khỏi xung đột. `StaffPage.jsx` (danh sách "Ảnh vừa tải lên") vẫn chờ Phúc đổi sang `AuthImage`.

## 10/12/2026 — Phúc (Mở khóa Ngày 2)

- **Các hàm dùng chung TN §5.2 đã triển khai thật (giữ nguyên chữ ký, mở khóa Minh làm R7 và `bookings/view.js`):**
  - `payments/service.assertNoPendingPayment(db, bookingId)`: tự động chuyển khoản quá hạn sang `Thất bại` rồi kiểm tra nếu còn khoản `Chờ thanh toán` chưa hết hạn thì ném `409` `"Khách đang thanh toán đến HH:MM."`.
  - `payments/repo.listForBooking(db, bookingId, { viewer })`: trả `[{ id, kind, amount, status, expiresAt }]` (thêm `receivedLate`, `receivedAt` nếu `viewer.role === 'admin'`). Ngoài ra cung cấp `payments/repo.getPendingForBooking(db, bookingId)` (trả `{ paymentId, kind, amount, expiresAt, gatewayUrl } | null` để `view.js` dựng `pendingPayment`) và `payments/repo.listLateForBooking(db, bookingId)` (để `view.js` dựng `lateReceived`).
  - `jobs/service.{createForBooking,syncSchedule,lockForBooking}`: tạo tối đa 3 việc `job-<num>-makeup|photo|edit` (`Chưa bắt đầu`), đồng bộ `staff_id` theo booking khi đổi lịch (không bao giờ xóa việc).
  - `reminders/service.{createFor,rebuildFor,cancelFor,listForBooking}`: tính mốc `scheduledAt = studioInstant(day, earliest) - reminderHoursBefore`, tạo/cập nhật (đánh dấu `superseded = true` các dòng `Chờ gửi`, giữ dòng `Đã gửi`) và liệt kê nhắc lịch hiển thị cho booking.
- **Lưu ý đang chờ Minh (nhắn qua kênh nhóm):**
  1. **Đã chốt ở mục tích hợp bên dưới:** `setState` đặt `remaining_due = 0` khi trả đủ.
  2. **Đã chốt ở mục tích hợp bên dưới:** `setState` tự hoàn thành hội thoại trong transaction của receive.
  3. Test R4 ca "lịch bị chiếm sau khi nhận cọc" (`R4-deposit-booking.test.js`) đang đợi Minh giao `scheduling.checkSlot` thật (điểm chờ W2).
- **Host VNPay sandbox mới nhận qua email đăng ký:** `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` (đã cập nhật vào `server/.env` & `marking.env`; nhắc Tuấn cập nhật giá trị mẫu trong `.env.example` / `config.js` nếu cần).

## 10/12/2026 — Tích hợp Minh/Phúc: booking state và payment view

- Theo yêu cầu trực tiếp trong phiên Codex: sửa phần `bookings/`, chốt giao diện với module của Phúc; giữ chữ ký hiện có, không sửa `app.js`, `payments/` hay router fulfilment.
- `setState(db,id,{paymentStatus:'Đã thanh toán đủ'})` đặt `remaining_due=0`. `setState(db,id,{status:'Hoàn thành'})` tự chuyển hội thoại liên kết sang `Hoàn thành` trên cùng transaction; hủy không đổi hội thoại. Phúc chỉ gọi sau các kiểm tra và khóa booking trong `withTx` (TN §5.2).
- `listForBooking` vẫn trả **mảng**; `view.js` ghép `payments`, owner-only `pendingPayment`, Admin-only `lateReceived` bằng các helper Phúc đã giao. `depositReceived`/`slotNotice` suy ra từ trạng thái booking, không cộng khoản nhận sau hạn. Chi tiết kiểu dữ liệu ở `docs/api/04-bookings.md`.
- Router `/receive` của Phúc hiện vẫn là scaffold; thay đổi này cung cấp writer dùng chung và payment view, không tuyên bố endpoint nhận ảnh đã hoàn thiện.


## 10/12/2026 — Bổ sung tích hợp HTTP nhận ảnh sau review

- Thay phần scaffold của `POST /api/bookings/:id/receive` bằng handler và `fulfilment.service.receivePhotos`: chỉ chủ booking là customer, kiểm input, khóa row, kiểm booking đã đặt lịch + trả đủ + link, gọi `setState` và `toView` trong `withTx`. Không cần Minh thêm hàm conversations hay Phúc UPDATE conversations trực tiếp.
- `R6-receive.test.js`: 6 test HTTP mới chứng minh `200` đồng bộ booking/hội thoại, quyền truy cập, từ chối sai điều kiện/input, nhận lại/đồng thời và rollback khi UPDATE conversations lỗi. Test cũ giữ nguyên; toàn suite 40/41 (blocker R4 `checkSlot` stub vẫn như trước).
- Phản hồi review mở rộng phạm vi lượt trước sang tích hợp endpoint của Phúc. Nội dung “router receive vẫn scaffold” ở mục bàn giao trước là tình trạng tại commit `50e41d6`, đã được xử lý trong lượt này. Chưa triển khai selection, remaining-payment start hay Admin PATCH link.


## 11/12/2026 — Minh: hoàn thiện phần 3.2 trên base 9c69efb

- R1: scheduling.checkSlot/hours thật, kiểm người + phòng + unavailability, khoảng nửa mở, không makeup, gợi ý tối đa ba đúng tài nguyên/thời lượng. Deposit recheck giữ chữ ký và không áp giờ mở cửa mới; R4 chờ Minh nay xanh.
- Conversations: current/ID cụ thể, ownership, khóa định tuyến theo khách, superseded giữ history, canCreateBooking/lý do khóa; propose/agree/request có transaction và trạng thái tự động. Request mới đối chiếu proposal hiện hành, không chỉ request cũ.
- Bookings: create sau agree duy nhất, snapshot tiền/headcount, filter/sort whitelist và SQL ownership; PATCH khóa lịch/booking, pending/job/no-op, hủy giữ việc và tiền, cọc chờ đổi giờ → booked, link cần đủ tiền + edit xong. View đủ assignments/unitPrice/khóa/payment; giữ setState/receive đã bàn giao.
- Client của Minh nối API, gói/số người/nhân sự, gợi ý và proposal thay thế, current và history, payment/late receipt, các lý do khóa. Hỗ trợ 401 cần một dòng ProtectedRoute của Tuấn để truyền notice; không sửa AuthContext/apiClient/app.js.
- Test mới theo docs → đỏ → code: tổng suite 68/68, không sửa test cũ. Contract 03 8/8, 04 7/7, đoạn PATCH/receive 06 7/7 HTTP examples pass; checker inventory --only và endpoints accounts/settings ngoài phạm vi vẫn báo lỗi. Client lint/build thành công, DOM functional + API thật pass; catalogue fixture chỉ dùng trong kiểm thử, Chromium thật chưa có do tải 403.
- Tài liệu: docs/api/03-chat.md, 04-bookings.md, đoạn PATCH của 06-admin.md; docs/pa4/fragments/booking.md để Tuấn ghép BACKEND. Catalogue production vẫn chờ Tuấn; không thêm mock/fallback để che lỗi.

## 13/12/2026 — Tuấn: T9 rà soát chéo (làm sớm phần N5)

- **SQL:** không có câu nào dựng từ dữ liệu request bằng template string hay `+`. Hai chỗ duy nhất có `${…}` trong SQL là `jobs/repo.js` (hằng `JOB_CONTEXT_SELECT` và chuỗi cố định `FOR UPDATE OF j, b` theo biến boolean) — an toàn.
- **`process.env`:** chỉ đọc trong `server/src/config.js`; client và `tools/` không đọc.
- **Bí mật:** chỉ `server/.env.example` được track; `.env`, `server/.env`, `marking.env` bị `.gitignore` bỏ qua. Tìm giá trị thật của `JWT_SECRET`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, mật khẩu DB trong mọi commit mọi nhánh (`git log --all -S`, không in giá trị): **không có**. Không có fallback bí mật trong code.
- Khác: không dùng gói `cors`/`*`; không có `.skip`/`.only`/`todo` trong test; `package-lock.json` không có gói nào có install script; không trả `err.stack`.
- **Contract-check** từng file, seed lại trước mỗi file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, **0 FAIL** (dòng kiểm kê README khi dùng `--only` không tính).
- Test S1 thêm `PUT /selection` và `POST /payments/remaining` của Phúc (đã có `checkIds('id')`). `npm test` 109/109.
- Nhắc Phúc: lint có cảnh báo mới `react(set-state-in-effect)` ở `PaymentResultPage.jsx:68` (không chặn build).

## 14/12/2026 — Tuấn: chạy thử T11 trên bản build và ghép T12 `BACKEND.md`

- **Chạy thử T11** (bản build `client/dist` ở 4173 + API 3001, seed mới): G1–G11 đều chạy được với các tài khoản demo. Khởi động lại không seed: dữ liệu còn nguyên. Đổi `JWT_SECRET`: trang Superadmin đưa về `/login` kèm thông báo, đăng nhập lại về đúng trang. Ảnh preview sau khởi động lại: chủ booking, Admin, Staff được giao mở được; người khác `403`, không token `401`.
  - Ở bước VNPay, trang thanh toán sandbox thật đã mở (URL và chữ ký được chấp nhận), nhưng **chưa nhập thẻ**: kết quả trả về được ký bằng `server/test/helpers/vnpay.js`. Lần T11 chính thức (sau 18:00 15/12) phải trả bằng thẻ NCB thật.
- **Đã sửa (file của Tuấn, `e9a9786`):** trang mới `/bookings` "Lịch chụp của tôi" liệt kê booking của chính khách (trước đây link cố định `GS-1024`); bỏ chữ PA#3/mock ở footer, trang đăng nhập, trang 404; đăng xuất bình thường không còn hiện thông báo "phiên hết hạn".
- **Nhờ Minh:** thông báo đề xuất bị thay hiện mã nội bộ: "Đề xuất proposal-linh (14:00–16:00) đã được thay…" — nên hiện giờ/ngày thay vì id.
- **Nhờ Phúc:**
  - `PaymentResultPage` sau khi trả đủ 70% hiện "Còn lại:" trống (nên là 0đ hoặc ẩn dòng).
  - `BookingPage.jsx` (`DEFAULT_BOOKING_ID='GS-1024'`, nhánh riêng cho `GS-1024`) và `BookingPhotoGallery.jsx` (`bookingId='GS-1024'`) vẫn mặc định GS-1024; nay đã có `/bookings` nên có thể bỏ.
- **T12 `BACKEND.md`:** đủ 10 mục rubric, ghép từ `fragments/phuc.md`, `fragments/minh.md` và phần của Tuấn. §5 có bảng R1–R9/S1–S5 (file, tên test) và §5.1 các request kiểm tay; mỗi nhóm request R1–R8, S1, S3, S4 đã chạy bằng `tools/contract-check.mjs --strict-values` trên seed mới: **0 FAIL**. §9 liệt kê quyết định PO theo mã B1–B9, **cột link còn trống** — ai giữ link bài PO gửi Tuấn điền.
- `client/dist/` bị `client/.gitignore` bỏ qua nên không có trong git; khi đóng zip (N7) phải build lại và chép kèm.

## 14/12/2026 (tối) — Tuấn: thầy dời hạn PA#4, thay `tools/contract-check.mjs` bằng bản chính thức

- **Hạn mới: 22:00 thứ Tư 23/12/2026.** So từng chữ rubric mới với `docs/pa4/PA4-rubric-express-back-end.pdf`: chỉ đổi hạn nộp, **không thêm yêu cầu**. Mã và README contract-check thầy gửi lại trùng bản trong `docs/pa3/`.
- `tools/contract-check.mjs` cũ là bản nhóm tự viết hồi PA#3, không phải công cụ thầy chạy khi chấm. Đã thay bằng bản chính thức (`25883bc`), đường dẫn giữ nguyên nên lệnh cũ vẫn dùng được. File thầy gửi là file Word bị đổi đuôi `.mjs`: **đừng mở rồi dán tay**, cứ pull về là có.
- Chạy bản chính thức, seed lại và khởi động server trước mỗi file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, **0 FAIL**; bảng endpoint README có ví dụ đủ **26/26**. Các check R1–R8, S1, S3, S4 trong `BACKEND.md` §5.1 (`--strict-values`): 0 FAIL.
- **Nhờ Phúc** (không làm FAIL, chỉ là note): `07-payments.md` ghi lỗi 404 là "Không tìm thấy tài nguyên." nhưng server trả "Không tìm thấy booking.".
- Ngày đóng băng và hạn nội bộ trong `PhanCongPA4.md` (15/12, 16/12) cần cả nhóm chốt lại theo hạn mới.

## 15/12/2026 — Tuấn: kiểm phần sửa của Phúc và Minh, bản nháp tự đánh giá

- **Phúc** (`b9d61ef` docs(api) → `39e8cf8` fix(client) → `6256d12` log): xong cả ba việc. Trang kết quả sau khi trả đủ 70% không còn dòng "Còn lại:" trống; `BookingPage`/`BookingPhotoGallery` hết mặc định `GS-1024` (không có mã → trỏ về `/bookings`); ví dụ 404 của `07-payments.md` khớp server, có dòng `## Changes`.
- **Minh** (`03bf568` prompt → `fef83f6` test → `28f94ef` fix): thông báo đề xuất bị thay nay là "Đề xuất chụp 14:00–16:00 ngày Thứ Bảy, 24/10/2026 đã được thay bằng đề xuất mới." Còn nhỏ (không ảnh hưởng điểm): thẻ đề xuất đang chờ vẫn in ngày dạng `2026-10-25`.
- Kiểm trên code mới nhất (sau pull): server `npm ci --ignore-scripts` + `npm test` **111/111**; client `npm ci`, lint (chỉ cảnh báo cũ `resultFor`), build OK, `npm run test:pa4` **7/7**; contract-check chính thức 7 file **0 FAIL**; `git diff 1fdee65..HEAD -- server/test` rỗng. Xem trên bản build: ba chỗ sửa hiển thị đúng.
- `SELF_ASSESSMENT_REPORT.md`: bản nháp **90/100** kèm minh chứng từng tiêu chí — cả nhóm đọc lại. Điểm trừ chính: tiêu chí 7 (test R1/R7 vào cùng commit với code ở `e611471`) và 10 (commit đó gộp nhiều phần; `dc3f155` ghi chung chung).
- `PhanCongPA4.md`: ghi hạn mới 23/12; **cả nhóm cần chốt** mốc đóng băng code, ngày T11 chính thức và hạn nộp nội bộ.
- **T11 chính thức (Tuấn, 15/12):** chạy tay G1–G11 trên bản build, trả cọc và 70% bằng thẻ NCB trên VNPay sandbox — đạt. Không lưu mã giao dịch (đã seed lại). Hai lỗi hiển thị chung ("Dữ liệu/Lịch không hợp lệ.") do nhập sai định dạng/chọn sai gói; nhóm quyết định không sửa.
- **Bản sạch Node 22 (Tuấn, 15/12):** link bài PO vào `BACKEND.md` §9; `node:22-slim` trên bản clone: `npm ci --ignore-scripts`, `npm test` 111/111, seed, start, contract-check 7 file 0 FAIL; `client/dist` build lại (chép tay vào zip).
- **Tự đánh giá (Tuấn, 15/12):** `SELF_ASSESSMENT_REPORT.md` theo template của môn, **91/100** → tên zip `23120184-23120330-24120090_91.zip` nếu cả nhóm đồng ý. Rubric/tool tải về khớp bản trong repo. AI-LOG giữ nguyên các mục PA#2/PA#3 (rubric yêu cầu); brief chỉ còn lời đã gửi.
