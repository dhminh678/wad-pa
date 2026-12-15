# Brief — GradStudio PA#4 (Back end in Express)

File này lưu **đúng những gì nhóm đã gửi cho trợ lý AI** trong PA#4, theo thứ tự thời gian. Brief PA#3 vẫn còn trong lịch sử Git (commit `4669479` trở về trước).

Quy ước: mỗi thành viên dán **Prompt khung** (mục 0) vào đầu lần gọi trợ lý, rồi thêm phần *Nhiệm vụ* cụ thể. Mỗi prompt thật được ghi thành một mục bên dưới, kèm người gửi và ngày.

---

## 0. Prompt khung dùng chung (PhanCongPA4 §5.3)

```text
Dự án GradStudio, server Express 5 + PostgreSQL 17 trong server/. Đọc docs/api/, docs/pa4/ThongNhatKyThuatPA4.md, AGENTS.md.
Nhiệm vụ: <một quy tắc/endpoint>. Phạm vi file: <thư mục của mình>.
Ràng buộc: contract trong docs/api/ là chuẩn; quy tắc R1–R9 và năm lỗi S1–S5 của rubric PA#4 là ràng buộc cứng.
  R1 trùng người + phòng (Mai bận 08:00–12:00 ngày 24/10/2026; gợi ý giờ trống) · R2 chỉ tạo booking sau khi khách đồng ý ·
  R3 server tự tính tiền (1.800.000 / 540.000 / 1.260.000; body có price/amount → 400) · R4 cọc thành công mới giữ chỗ, kiểm lại lịch, tạo việc + nhắc ·
  R5 chỉ chủ booking chọn ảnh, chỉ ảnh preview của booking đó, ≤ số ảnh của gói · R6 đúng thứ tự bước, nhảy trạng thái → 409 ·
  R7 đổi giờ kiểm lại R1, hủy nhả người + phòng · R8 cổng VNPay sandbox thật, chữ ký sai/thiếu/sai tiền → từ chối, gửi hai lần áp một lần ·
  R9 e-mail nhắc lịch có mã booking, giờ, địa điểm; chạy lại không gửi thêm; booking hủy không gửi.
  S1 không nối chuỗi SQL · S2 không bí mật trong code/lịch sử, thiếu JWT_SECRET thì dừng · S3 không CORS mở ·
  S4 kiểm quyền sở hữu (403/404, 401 khi không token) · S5 upload kiểm byte đầu + kích thước, tên do server đặt, phục vụ bằng content type ảnh.
Thứ tự: test đã viết và commit (đang đỏ) → viết code cho đến khi test xanh. KHÔNG sửa test, contract hay seed để cho qua — nếu thấy không thể, dừng lại và báo.
Thư viện: express, pg, bcryptjs, jsonwebtoken, zod, multer, nodemailer. KHÔNG thêm gói có install script (kiểm bằng npm view <gói> scripts).
Biến môi trường chỉ đọc trong src/config.js và phải có trong .env.example (placeholder): PORT, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN,
  BCRYPT_ROUNDS, CORS_ORIGIN, UPLOAD_DIR, MAX_UPLOAD_BYTES, APP_NOW, PAYMENT_TTL_MINUTES, VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL,
  VNP_RETURN_URL, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, STUDIO_NAME, STUDIO_ADDRESS, REMINDER_INTERVAL_SECONDS.
  Không đặt bí mật/fallback trong code.
Mọi truy vấn dùng tham số $1,$2; tên cột sort/filter qua danh sách trắng. Không nối chuỗi SQL.
Kiểm tra xong bằng: npm ci --ignore-scripts, npm test, npm run seed, các check trong BACKEND.md.
```

---

## Prompt 1 — Tuấn — Ngày 1 PA#4 (10/12/2026)

**Công cụ:** Claude Code (desktop, model Claude Opus 5.5).

Yêu cầu nguyên văn:

> đọc repo dùm tui để hiểu code hiện tại thì đã xong phần pa3 tui cần bạn đọc kỹ pa4 rubik + file brief, file thống nhất PA4, tốm gọn là đọc kỹ các file trong thư mục pa4 xong làm dùm Tui ngày 1 trong phân công PA4 tui là Tuấn á

Phạm vi trợ lý tự rút ra từ `PhanCongPA4.md` §3.3 và §4 (dòng N1 của Tuấn), dùng Prompt khung ở mục 0:

```text
Nhiệm vụ: Ngày 1 của Tuấn — T1 (AGENTS.md + brief.md), T10 phần Ngày 1 (docs/api/01-auth.md, 02-catalogue.md, README.md),
T2 khung server `chore(server): scaffold` theo TN §1.2, §5.1, §5.2, §8.2 và Phụ lục A (config, clock, db, http, auth, app.js mount mọi router,
test/helpers.js, schema.sql, npm test/seed/start chạy được), T3 seed.js + seedData.js theo TN §7.
Phạm vi file: server/package*.json, server/.env.example, server/src/{app,server,config,clock}.js, server/src/{db,http,auth,catalogue,admin,uploads}/*,
stub đúng chữ ký cho module của Minh/Phúc, server/test/helpers.js, docs/api/{01,02,README}, .gitignore, AGENTS.md, brief.md, AI-LOG.md.
Thứ tự commit: docs(api) → chore(server): scaffold → test (đỏ) → feat (xanh). Không viết logic nghiệp vụ của Minh/Phúc.
```

---

## Prompt 2 — Tuấn — Ngày 1 PA#4 (10/12/2026): sắp xếp lại repository

**Công cụ:** Claude Code (desktop, model Claude Opus 5.5).

Yêu cầu nguyên văn:

> Hiện tại repo vẫn còn 1 số file của pa2 và pa3 chưa được hay cất vào chổ khác để vậy tui sợ làm nhầm thầy cũng khó chấm ở giai đoạn pa4 này tui cần bạn sắp xếp lại repo á

Phạm vi trợ lý tự rút ra từ rubric PA#4 ("Where things go", "What you hand in") và mục Repository của `AGENTS.md`:

```text
Nhiệm vụ: dời file PA#2/PA#3 khỏi thư mục gốc vào docs/pa2/, docs/pa3/; gốc chỉ còn hồ sơ PA#4.
Ràng buộc: chỉ git mv, không xóa file nào; ghi danh sách vào docs/pa3/REPOSITORY_CLEANUP_REPORT.md trước khi dời;
sửa mọi liên kết tương đối bị ảnh hưởng; không đổi server/, client/src, mock/, docs/api/, test hay seed.
Kiểm tra: không thêm liên kết gãy, npm test, contract-check 01-auth, client lint + build.
```

---

## Prompt 3 — Phúc — Ngày 1 PA#4 (10/12/2026)

**Công cụ:** Antigravity (Google DeepMind).

Yêu cầu nguyên văn:

> dựa vào các file yêu cầu, hãy tìm các công việc cần làm trước và công việc của Phúc để thực hiện trước cho các thành viên sau có thể thực hiện tiếp tục; làm các bước bạn tự thực hiện được và đưa tôi các bước thủ công để tôi thực hiện, sau đó đưa tôi hướng dẫn để tôi tiếp tục thực hiện

Phạm vi áp dụng theo `PhanCongPA4.md` §3.1, §4 (dòng N1 của Phúc) và Prompt khung ở mục 0:

```text
Nhiệm vụ: Ngày 1 của Phúc — chuẩn bị môi trường cục bộ (Docker PostgreSQL 17 + Mailpit, npm ci --ignore-scripts, khung .env & marking.env không commit),
contract-first (tạo mới docs/api/07-payments.md, cập nhật đoạn jobs của docs/api/05-staff.md), và viết test đỏ R8/R3 & R4 (test/helpers/vnpay.js, R8-payments.test.js, R4-deposit-booking.test.js).
Phạm vi file: docs/api/07-payments.md, đoạn jobs của docs/api/05-staff.md, server/test/helpers/vnpay.js, server/test/R8-payments.test.js, server/test/R4-deposit-booking.test.js, brief.md, AI-LOG.md.
Thứ tự commit: docs(api) → test(R8) (đỏ) → test(R4) (đỏ). Không sửa file thuộc quyền Minh/Tuấn.
```

---

## Prompt 4 — Phúc — Ngày 2 PA#4 (10/12/2026)

**Công cụ:** Antigravity (Google DeepMind).

Yêu cầu nguyên văn:

> triển khai luôn cho tôi ngày 2 của Phúc

Phạm vi áp dụng theo `PhanCongPA4.md` §3.1, §4 (dòng N2 của Phúc) và Prompt khung ở mục 0:

```text
Nhiệm vụ: Ngày 2 của Phúc — triển khai payments/vnpay.js (HMAC-SHA512), payments/{repo,service,routes}.js (start deposit + confirm, R8/R3/S4)
và bộ hàm dùng chung TN §5.2 trong jobs/{repo,service}.js và reminders/{repo,service}.js để mở khóa Minh và làm xanh R8, R4 (phần không lệ thuộc W2).
Phạm vi file: server/src/payments/*, server/src/jobs/{repo,service}.js, server/src/reminders/{repo,service}.js, docs/pa4/CHANGELOG-NOI-BO.md, brief.md, AI-LOG.md.
Ràng buộc: không sửa server/test/*, app.js, config.js hay file của Minh/Tuấn; không đọc process.env ngoài config.js; SQL tham số hóa $1, $2.
```

---

## Prompt 5 — Tuấn — làm sớm phần việc không phải chờ (10/12/2026)

**Công cụ:** Claude Code (desktop), model Claude Opus 5.5.

Yêu cầu nguyên văn (hai tin nhắn liên tiếp):

> đọc dùm tui Project hiện tại, Tui là tuấn tui định làm nhanh nhất có thể không cần đợi ngày á á, bạn xem thử có cần đợi phần nào của ai không ngoài ra hiện tại Phúc đã đăng ký xong sandbox vnpay […] file mark env đã đươck để trong repo bạn lên plan cho Phần của Tuấn làm trước nếu phần nào cần đợi thì cứ dừng ở đó oke. chưa thực hiện code hay gì hết nhen chỉ là lên plan thôi coi có khả thi cho tuấn làm trước hay không thoi

> oke làm lun đi

Phạm vi áp dụng theo `PhanCongPA4.md` (T4–T8 của Tuấn) và Prompt khung ở mục 0:

```text
Nhiệm vụ: giai đoạn A — mọi phần của Tuấn không phải chờ người khác: T5 catalogue + admin accounts/settings, T4 ma trận 403 cho endpoint Superadmin,
S3 CORS, S5 upload + file bảo vệ, T8 client (apiClient 401, AuthImage, Superadmin giờ cuối tuần, Home 6 gói, PreviewUploadForm), BACKEND.md §4 §6 §7 và hàng S.
Phạm vi file: thư mục của Tuấn (auth, catalogue, admin, uploads, app.js, config.js, http/validate.js, db/schema.sql + seed), docs/api 06-admin và đoạn upload của 05-staff,
client của Tuấn, tools/contract-check.mjs, BACKEND.md, CHANGELOG-NOI-BO, brief.md, AI-LOG.md.
Thứ tự commit: docs(api) → test (đỏ) → feat cho từng phần. Dừng ở phần cần file của Phúc/Minh (App.jsx route /thanh-toan/ket-qua, ma trận S1/S4 trên endpoint của bạn khác).
```

---

## Prompt 6 — Tích hợp booking state và payment view (10/12/2026)

Yêu cầu nguyên văn:

```text
làm cho tôi phần Trong server/src/bookings/repo.js (setState), cần cập nhật thêm remaining_due = 0 khi paymentStatus === 'Đã thanh toán đủ' (vì Phúc không trực tiếp UPDATE bookings).
Khi POST /api/bookings/:id/receive thành công, thống nhất cách chuyển conversations.status = 'Hoàn thành' (setState tự cập nhật hay Minh cung cấp hàm bên conversations).
Thống nhất đầu ra của payments.repo.listForBooking(db, bookingId, { viewer }) để Minh gắn vào server/src/bookings/view.js (payments[], pendingPayment, depositReceived/slotNotice, lateReceived).
đọc kĩ docs/pa4, agents.md
```

Phạm vi thực hiện: `server/src/bookings/{repo,view}.js`, test tích hợp mới, contract `04-bookings`/ghi chú bàn giao `07-payments`, TN §5.2, changelog và nhật ký. Giữ nguyên các chữ ký dùng chung và đầu ra mảng của `payments.repo.listForBooking`; không triển khai thay router fulfilment của Phúc. `setState` được gọi trong `withTx` sau kiểm quyền, điều kiện nghiệp vụ và khóa booking. Không sửa test cũ hoặc seed để làm xanh; ghi rõ các stub và giới hạn contract-check còn tồn tại.

---

## Prompt 7 — Tích hợp endpoint nhận ảnh sau phản hồi review (10/12/2026)

Phản hồi nguyên văn:

````text
## **2. Đồng bộ&#x20;**`conversations.status`**&#x20;khi nhận ảnh**

ĐẠT Ở TẦNG REPOSITORY – CHƯA TÍCH HỢP ENDPOINT

Commit đã chọn phương án **để&#x20;**`setState()`**&#x20;tự cập nhật conversation**, thay vì yêu cầu Minh cung cấp thêm hàm riêng trong `conversations`.

Đã triển khai:
```
const booking = rows[0] || null

if (booking && status === 'Hoàn thành') {
  await db.query(
    "UPDATE conversations SET status = 'Hoàn thành' WHERE id = $1",
    [booking.conversation_id],
  )
}

return booking
```

Thiết kế này hợp lý vì:

- Cập nhật booking và conversation bằng cùng `db`.
- Nếu transaction lỗi, cả hai cập nhật cùng rollback.
- Chỉ cập nhật conversation liên kết với booking tương ứng.
- Hủy booking không tự động hoàn thành conversation.
- Không cần Phúc viết thêm câu `UPDATE conversations`.

**Nhưng còn một thiếu sót quan trọng:**

Tại commit này, `server/src/fulfilment/routes.js` vẫn chỉ có:
```
import { Router } from 'express'

export const router = Router()
```

Tức là chưa có handler `POST /:id/receive`.

`app.js` đã mount fulfilment router, nhưng router hiện rỗng. Vì vậy, endpoint nhận ảnh chưa thực sự gọi `setState()`.

Test mới chỉ kiểm tra trực tiếp `setState()` bằng `withTx`, chưa gọi HTTP `POST /api/bookings/:id/receive` thành công.
````

Phạm vi tiếp tục: hoàn thiện riêng `POST /api/bookings/:id/receive` trong `fulfilment/{routes,service}.js`, thêm test HTTP mới và cập nhật contract/nhật ký. Giữ chữ ký `setState` và `toView`, không sửa `app.js`, test cũ hoặc seed; không triển khai selection/remaining-payment start trong lượt này.

---

## Prompt 8 — Toàn bộ phần Minh PA#4 trên commit 9c69efb (10–11/12/2026)

Yêu cầu của người dùng (chuẩn hóa escape Markdown từ chat, giữ nguyên nội dung):

````text
làm cho tôi phần ### 3.2. ĐẶNG HỒNG MINH — Hội thoại · trùng lịch · booking (nặng)

**Sở hữu quy tắc:** R1, R2, R7 (và R3 ở phía giá booking). **S1** cho phần lọc/sắp xếp của mình, **S4** cho hội thoại + booking.

**Endpoint:**
| Endpoint | File chính |
|---|---|
| GET /api/conversations (+ ?status=) · POST …/messages · POST …/request · POST …/proposal · POST …/agree | conversations/* |
| POST /api/clash-check | scheduling/routes.js, engine.js, suggest.js |
| POST /api/bookings · GET /api/bookings (+ ?status=&sort=) · GET /api/bookings/:id · PATCH /api/bookings/:id | bookings/* |

**Ưu tiên bên trong (để mở khóa Phúc):** (1) scheduling.checkSlot + R1 trước 12:00 Ngày 2; (2) bookings.view.toView đủ trường; (3) rồi mới đến máy trạng thái hội thoại, định tuyến current, đề xuất superseded, đổi giờ/hủy với khóa [TN §2.2–2.4].

**Test:** R1 … (09:00 gọi tên Mai & 08:00–12:00 + có gợi ý 13:00–14:00/14:00–16:00; Đã đặt lịch chặn, Chờ cọc không chặn; kề nhau OK; ngoài giờ mở cửa; booking không makeup) · R2 … (pending → 409; agreed → 201; superseded → 409) · R3 … (giá/cọc/còn lại; body có price → 400; per_person × headcount) · R7 … (đổi giờ trùng → 409; hủy nhả người+phòng; đang có khoản chờ → 409; PATCH {status} → 409; đã hoàn thành → 409) · test chat: định tuyến current/id cụ thể/đã có booking → hội thoại mới · S4 … (linh tạo/đổi/hủy booking; customer2 đọc hội thoại của Linh).

**Client:** StudioPage + components/studio/* (danh sách hội thoại có lọc, chat, canCreateBooking + lý do khóa, clash-check hiện lý do + gợi ý, gửi đề xuất thay thế, tạo booking có chọn nhân sự/số người, quản lý booking: đổi giờ/hủy/link, hiện payments, lateReceived) và CustomerChatSection (bí danh current, form yêu cầu có packageId/headcount, hiện đề xuất đã superseded).

**Tài liệu của Minh:** docs/api/03-chat.md, 04-bookings.md, đoạn PATCH của 06-admin.md; docs/pa4/fragments/minh.md (các hàng R1, R2, R7, R3-giá + mô tả mô hình dữ liệu lịch/hội thoại cho §4).
````

Phạm vi: tuân theo AGENTS.md và TN. Giữ app.js, schema, seed và module của Phúc/Tuấn. Ngoại lệ hỗ trợ client cần thiết: một dòng ProtectedRoute truyền authExpiredNotice sang LoginPage khi logout; không thay kiểm quyền, AuthContext hay apiClient.

## Prompt 9 — Tuấn — S1/S4, R4 và AuthImage trong Booking Gallery (11/12/2026)

**Công cụ:** Codex (ChatGPT Work Mode); kiểm lại bằng Claude Code (desktop, Claude Opus 5.5).

Yêu cầu nguyên văn của người dùng:

```text
S1/S4 cho hội thoại, lịch và booking, Lỗi R4 “lịch bị chiếm sau khi nhận cọc” ,Dùng `AuthImage` trong Booking Gallery  ,làm các việc có thể làm được còn các việc còn chờ thì cứ đợi.
```

---

## Prompt 10 — Phúc — Ngày 3 PA#4 (12/12/2026)

**Công cụ:** Antigravity (Google DeepMind).

Yêu cầu nguyên văn:

> /plan thực hiện công việc ngày 3 nhưng lên cho tôi plan trước
> 1. duyệt kế hoạch
> 2. đã bật docker desktop

Phạm vi áp dụng theo `PhanCongPA4.md` §3.1, §4 (dòng N3 của Phúc) và Prompt khung ở mục 0:

```text
Nhiệm vụ: Ngày 3 của Phúc — (1) G8/S4 GET/PATCH /api/staff/jobs (3 trạng thái đóng, mọi luật khóa TN §2.7, booking hủy vẫn hiện + khóa);
(2) R9 reminders/mailer.js + runDueReminders() + CLI npm run reminders (appNow(), FOR UPDATE SKIP LOCKED, nodemailer qua Mailpit/SMTP giả);
(3) tạo client/src/pages/PaymentResultPage.jsx (export default) cho route /thanh-toan/ket-qua để bàn giao Tuấn gắn App.jsx.
Phạm vi file: server/test/G8-staff-jobs.test.js, server/test/R9-reminders.test.js, server/src/jobs/*, server/src/reminders/*, client/src/pages/PaymentResultPage.jsx, brief.md, AI-LOG.md.
Thứ tự commit: test(G8) (đỏ) → feat(G8) (xanh) → test(R9) (đỏ) → feat(R9) (xanh) → feat(client). Không sửa app.js, config.js, App.jsx, hay test/file của Minh/Tuấn.
```

---

## Prompt 11 — Tuấn — hoàn tất N4 (13/12/2026)

**Công cụ:** Claude Code (desktop), model Claude Opus 5.5.

Yêu cầu nguyên văn:

> àm hai việc này bây giờ

(hai việc là 1. route `/thanh-toan/ket-qua` và gỡ `/payments/test/:id` trong `App.jsx`; 2. test S1 riêng của Tuấn cho mọi `:id` và `?status=`/`?sort=`.)

```text
Nhiệm vụ: T7 (S1) và phần còn lại của T8 — test S1 trước (thử đột biến vì code đã an toàn), rồi route kết quả VNPay trong App.jsx.
Phạm vi file: server/test/S1-injection.test.js, client/src/App.jsx, client/src/auth/roles.js, client/src/pages/LoginPage.jsx, BACKEND.md, CHANGELOG-NOI-BO, brief.md, AI-LOG.md.
Không sửa file của Phúc/Minh (PaymentResultPage, BookingPage, TestPaymentPage, route của module khác).
```

---

## Prompt 12 — Phúc — Sửa lỗi client PaymentResultPage (StrictMode) & BookingPage (cọc VNPay) (13/12/2026)

**Công cụ:** Antigravity (Google DeepMind).

Yêu cầu nguyên văn:

> fix các lỗi sau:
> PaymentResultPage.jsx bị kẹt ở "Đang xác minh" khi chạy npm run dev, do React StrictMode chạy effect hai lần.
> BookingPage.jsx vẫn gửi scenario khi bắt đầu cọc (server trả 400) và dùng navigate() để sang cổng thanh toán, nên khách vẫn chưa trả cọc được từ giao diện.

Phạm vi file: `client/src/pages/PaymentResultPage.jsx`, `client/src/pages/BookingPage.jsx`, `brief.md`, `AI-LOG.md`. Không sửa test hay file của thành viên khác.

---

## Prompt 13 — Phúc — Ngày 4 PA#4 (13/12/2026)

**Công cụ:** Antigravity (Google DeepMind).

Yêu cầu nguyên văn:

> làm tiếp ngày 4 của phúc

Phạm vi áp dụng theo `PhanCongPA4.md` §3.1, §4 (dòng N4 của Phúc) và Prompt khung ở mục 0:

```text
Nhiệm vụ: Ngày 4 của Phúc — (1) R5 PUT /api/bookings/:id/selection (kiểm rỗng/trùng/giới hạn gói/ảnh thuộc booking, khóa sau khi trả 70%/hủy/hoàn thành/chưa cọc);
(2) R6/R3 POST /api/bookings/:id/payments/remaining (cần việc chụp Hoàn thành + có ảnh chọn + đúng thứ tự bước, lưu kèm selectedPhotoIds tùy chọn, khóa 2 tab song song);
(3) cập nhật client phần Phúc (customerEndpoints.js, BookingPage.jsx, BookingPhotoGallery.jsx, StaffPage.jsx, JobCard.jsx).
Phạm vi file: server/test/R5-R6-fulfilment.test.js, server/src/fulfilment/{routes,service}.js, server/src/payments/{routes,service}.js,
client/src/api/customerEndpoints.js, client/src/pages/{BookingPage,StaffPage}.jsx, client/src/components/BookingPhotoGallery.jsx, client/src/components/staff/JobCard.jsx, brief.md, AI-LOG.md.
Thứ tự commit: test(R5) (đỏ) → feat(R5) (xanh) → feat(R6) (xanh) → feat(client) → docs(pa4). Không sửa test sẵn có, file của Minh/Tuấn, app.js hay App.jsx.
```

---

## Prompt 14 — Tuấn — Hướng dẫn chạy và gộp code (13/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> Bạn viết dùm tui 1 file hướng dẫn chạy ( báo gồm kết nối postgrese, khởi động môi trường chạy test + khởi động nhiều thứ khác nữa để nhìu khi tui tui check thủ công)

> chết rồi sửa conflict dùm tui sao tui pull về bị lỗi

---

## Prompt 15 — Tuấn — T9 rà soát chéo và S1 cho route mới (13/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> Giờ Tuấn làm tiếp được chưa đâu còn đợi phần ai nữa đâu phải khôn

> Làm luôn

---

## Prompt 16 — Phúc — Sửa cảnh báo lint `set-state-in-effect` ở `PaymentResultPage.jsx` (13/12/2026)

**Công cụ:** Antigravity IDE.

Yêu cầu nguyên văn:

> sửa lỗi sau: lint có một cảnh báo mới (không phải lỗi) ở PaymentResultPage.jsx:68, set-state-in-effect, vì gọi setState ngay trong effect. Build không bị ảnh hưởng.

Phạm vi áp dụng:

```text
Nhiệm vụ: Loại bỏ cảnh báo `react(set-state-in-effect)` trong `client/src/pages/PaymentResultPage.jsx` mà vẫn giữ nguyên cơ chế tái sử dụng promise đang chạy (`pendingConfirmRef`) dưới React StrictMode (`npm run dev`).
Phạm vi file: `client/src/pages/PaymentResultPage.jsx`, `brief.md`, `AI-LOG.md`. Không sửa `server/test/*`, `App.jsx` hay file của thành viên khác.
```


## Prompt 17 — Minh — Kiểm tra thứ tự commit PA#4 (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu nguyên văn:

> Kiểm tra lỗi thứ tự commit PA#4:
>
> Đọc AGENTS.md, docs/pa4/PhanCongPA4.md và phần quy trình Git/test trong docs/pa4/ThongNhatKyThuatPA4.md trước khi làm.
>
> Vấn đề cần xác minh:
> Commit e611471 có dấu hiệu gộp contract, test và implementation vào cùng một commit, trong khi quy định yêu cầu:
> docs(api) → test chạy đỏ đúng lý do → code làm test xanh.
>
> Yêu cầu:
> 1. Fetch lịch sử mới nhất, kiểm tra các nhánh và nội dung commit thực tế. Nếu clone shallow thì tải đủ lịch sử cần thiết.
> 2. Chỉ rõ nhóm file nào được thêm/sửa cùng commit, và lịch sử hiện có chứng minh được hay chưa chứng minh được quy trình test-first.
> 3. Kiểm tra xem có các commit gốc tách riêng trên nhánh khác không; nếu có, dẫn hash và nhánh làm bằng chứng.
> 4. Cập nhật AI-LOG.md trung thực về phần bằng chứng còn thiếu. Không ghi rằng đã test đỏ nếu chưa có kết quả xác minh.
> 5. Với các sửa lỗi tiếp theo, thực hiện thật theo thứ tự: viết test → chạy đỏ → commit test → sửa code → chạy xanh → commit code.
>
> Ràng buộc:
> - Không rebase, reset, amend, force-push hoặc viết lại lịch sử đã chia sẻ.
> - Không tách lại code đã hoàn thành để giả lập lịch sử test-first.
> - Không đổi tác giả hoặc thời gian commit.
> - Không sửa, nới hoặc bỏ test để làm xanh.
> - Không thay đổi chức năng ngoài phạm vi kiểm tra này.
>
> Báo cáo rõ: phát hiện, bằng chứng commit, tài liệu đã cập nhật và những điểm không thể khắc phục bằng lịch sử hiện có.

Phạm vi trợ lý tự rút ra từ rubric PA#4 (Tests, AI-LOG.md, Commit history), `AGENTS.md` và quy trình Git/test trong TN:

```text
Nhiệm vụ: kiểm tra nội dung và lịch sử commit e611471; đối chiếu contract, test và implementation, tìm bằng chứng các commit tách riêng nếu có; cập nhật AI-LOG.md về giới hạn bằng chứng.
Ràng buộc: chỉ kiểm chứng và sửa tài liệu; không viết lại lịch sử, không đổi tác giả/thời gian, không tách lại code để giả lập test-first, không sửa hoặc nới test. Không ghi đã chạy đỏ nếu chưa xác minh được.
Kiểm tra: đối chiếu các nhánh/commit và phạm vi diff, kiểm git diff --check; báo rõ điều đã chứng minh, điều còn thiếu và các lệnh thực sự đã chạy.
```

---

## Prompt 18 — Minh — Sửa deadlock giữa chat và tạo booking (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu triển khai (do trợ lý soạn, không phải nguyên văn người dùng):

> Sửa deadlock khi khách gửi tin nhắn đồng thời với Admin tạo booking trên cùng hội thoại. Hai thao tác hợp lệ phải thành công, vẫn giữ kiểm quyền, transaction và quy tắc hai tin đầu của cùng khách dùng một hội thoại.

Phạm vi trợ lý tự rút ra từ rubric PA#4 (R2, Tests, Commit history), `AGENTS.md` và TN §2.2, §5.2, §8:

```text
Nhiệm vụ: kiểm tra resolveForWrite trong conversations/repo.js và createBooking/insert trong bookings; loại bỏ vòng chờ users → conversation và conversation → khóa ngoại users.
Phạm vi file: docs/api/03-chat.md, docs/api/04-bookings.md, server/src/conversations/repo.js, server/test/R2-chat-booking-concurrency.test.js, brief.md, AI-LOG.md.
Ràng buộc: dùng Node 22, Express 5 và PostgreSQL 17; giữ chữ ký helper, ownership và khóa tuần tự theo khách; chọn khóa tương thích kiểm khóa ngoại; không bắt/nuốt deadlock, không bỏ khóa hoặc sửa module của thành viên khác; không đổi schema, seed hay dependency server.
Quy trình: bổ sung bảo đảm chat 200/create 201 và Changes, commit docs(api); viết test R2 gửi HTTP thật, điều phối sau các khóa PostgreSQL thật, không giả kết quả SQL/HTTP; chạy đỏ vì 500/deadlock rồi commit test; sửa production và chạy xanh sau đó. Không sửa/nới/bỏ test, không viết lại lịch sử.
Kiểm tra: chạy test mới cùng R2 current, hai tin đầu và hai create đồng thời; xác nhận chat/booking được lưu đúng một lần; kiểm git diff -- server/test sau sửa; ghi lệnh và kết quả đỏ/xanh thật vào AI-LOG.md. Không thêm Co-authored-by; dùng user.name/user.email đã cung cấp.
```

---

## Prompt 19 — Minh — Đồng bộ hội thoại `current` giữa hiển thị và gửi tin (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu triển khai (do trợ lý soạn, không phải nguyên văn người dùng):

> Đồng bộ hội thoại current để nội dung đang hiển thị và đích gửi chat/yêu cầu luôn khớp nhau. Gửi đề xuất vào hội thoại có tin cũ không được khiến màn hình chọn sai hội thoại; tin mới từ tab khác không được âm thầm đổi đích gửi.

Phạm vi trợ lý tự rút ra từ rubric PA#4 (R2, S4, luồng client dùng API thật), `AGENTS.md` và TN §2.2:

```text
Nhiệm vụ: kiểm tra GET conversations, resolveForWrite(current) và CustomerChatSection; tái hiện A có tin cũ, B có tin mới, Admin gửi proposal vào A làm updated_at của A mới hơn.
Phạm vi file: docs/api/03-chat.md, server/src/conversations/repo.js, client/src/components/CustomerChatSection.jsx, server/test/R2-current-display.test.js, client/tests/pa4-current.test.mjs, helper/dependency kiểm thử client, brief.md, AI-LOG.md.
Ràng buộc: sắp theo thời điểm tin nhắn mới nhất, chỉ fallback updated_at nếu chưa có tin, tie-break bằng id; giữ scope customer từ token, lọc status và quy tắc thread đã có booking/hoàn thành. Client ghim id đang hiển thị khi gửi, vẫn dùng current nếu chưa có thread. Không thêm field API, mock production hoặc mở rộng quyền truy cập.
Quy trình: cập nhật contract và Changes rồi commit docs(api); viết test R2 HTTP thật và test DOM chạy client thật với API/PostgreSQL; kiểm cả trường hợp A nhận tin mới sau khi B đã hiển thị nhưng trước khi gửi chat/request. Chạy đỏ do sai thứ tự/đích gửi, ghi kết quả và commit test trước code; sau đó đồng bộ SQL và đích gửi cho xanh.
Kiểm tra: chạy test mới, R2/S4 liên quan, lint/build; kiểm git diff -- server/test client/tests để giữ nguyên test đã commit. Dependency mới không có preinstall/install/postinstall và phải cài được bằng npm ci --ignore-scripts. Ghi kết quả thật, dependency và giới hạn DOM so với browser vào AI-LOG.md; không viết lại lịch sử hoặc sửa ngoài phạm vi.
```

---

## Prompt 20 — Minh — Đồng bộ gói và số người khi tạo booking (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu triển khai (do trợ lý soạn, không phải nguyên văn người dùng):

> Sửa form tạo booking giữ gói hoặc số người cũ sau khi tư vấn thay đổi. Sau đề xuất đổi gói, khách đồng ý và Admin cập nhật hội thoại, form phải tạo được booking bằng đúng gói đã tư vấn; dữ liệu nguồn không đổi thì refresh vẫn giữ bản nháp đang nhập.

Phạm vi trợ lý tự rút ra từ rubric PA#4 (R2, R3, luồng client dùng API thật), `AGENTS.md`, TN §2.2, §2.4, §2.5 và contract chat/booking:

```text
Nhiệm vụ: kiểm tra SchedulePanel, callback onProposal trong StudioPage, BookingForm và useSubmitForm; đồng bộ request.packageId sau proposal thành công và khởi tạo lại form khi nguồn packageId/headcount thực sự thay đổi, kể cả proposalId giữ nguyên.
Phạm vi file: docs/api/03-chat.md, docs/api/04-bookings.md, client/src/components/studio/SchedulePanel.jsx, client/src/pages/StudioPage.jsx, client/tests/pa4-booking-package.test.mjs, docs/pa4/fragments/minh.md, brief.md, AI-LOG.md.
Ràng buộc: giữ proposal response, lựa chọn nhân sự, canCreateBooking/lý do khóa và lỗi server; không bỏ kiểm tra 409 gói không khớp, không gửi tiền/status từ client; giá vẫn do server quyết định. Không reset form ở mọi render, không sửa helper form dùng chung/seed/test để che lỗi.
Quy trình: làm rõ contract và Changes rồi commit docs(api); viết test DOM với bundle React, HTTP và PostgreSQL thật: Premium → Chân dung → pending khóa tạo → agree → cập nhật → create 201 đúng gói/tiền; thêm headcount đổi với cùng proposalId và refresh nguồn không đổi giữ draft. Chạy đỏ do dữ liệu cũ, ghi kết quả và commit test trước khi sửa production; sửa code rồi chạy xanh, giữ nguyên assert.
Kiểm tra: test mới, server npm test, client test:pa4/lint/build và contract liên quan trên seed/start mới cho từng file; kiểm git diff -- server/test client/tests. Ghi lệnh, kết quả đỏ/xanh và giới hạn vào AI-LOG.md; không rebase/reset/amend/force-push hoặc thay đổi chức năng ngoài ba lỗi được giao.
```

---

## Prompt 21 — Phúc — Ngày 5 PA#4: dọn `BookingPage`, kiểm thử VNPay sandbox thật, Mailpit R9 & fragment `BACKEND.md` (14/12/2026)

**Công cụ:** Antigravity IDE.

Yêu cầu nguyên văn:

> tiếp tục lên plan cho task ngày tiếp theo của Phúc

> tôi duyệt và đã bật docker

> tôi không vào được trang web

> *(Gửi 3 ảnh chụp kết quả thử nghiệm thực tế trên trình duyệt: trang `/thanh-toan/ket-qua` cọc 30% `GS-1003` mã `pay09bdb8f7bf0d`, trang `/staff` của `tuan` chuyển `Chụp ảnh · GS-1001` sang `Hoàn thành` kèm trạng thái khóa `Chỉnh ảnh · GS-1001`, và trang `/thanh-toan/ket-qua` thanh toán 70% `GS-1001` mã `pay09482a835772`.)*

Phạm vi áp dụng theo `PhanCongPA4.md` §4 (dòng N5 của Phúc) và §8:

```text
Nhiệm vụ: Ngày 5 của Phúc — (1) dọn các chi tiết PA#3 còn sót trên BookingPage.jsx (nhân sự thật từ assignments, ẩn makeup khi gói không có makeup, số người/đơn giá, copy SMTP thật);
(2) chạy hồi quy server npm test (111/111), contract-check 05-staff.md & 07-payments.md, đối chiếu marking.env với server/.env;
(3) kiểm thử Mailpit R9 (chạy npm run reminders 2 lần) và thử cổng VNPay sandbox thật cho 1 giao dịch cọc 30% + 1 giao dịch 70% qua client bản build (:4173) và API (:3001);
(4) soạn docs/pa4/fragments/phuc.md để Tuấn ghép BACKEND.md ở Ngày 6, cập nhật brief.md và AI-LOG.md.
Không sửa server/test/*, app.js, App.jsx hay file của Minh/Tuấn.
```

---

## Prompt 22 — Tuấn — Chạy thử T11 và ghép T12 `BACKEND.md` (14/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> ủa code hôm nay Phúc có cần đợi tui gì không sao Phúc nhắn vậy nè "ại cần chạy T11 với ghép T12 á"

> Tui mới pull về rồi á làm luôn đi

Phạm vi trợ lý tự rút ra từ `PhanCongPA4.md` (T11, T12), rubric tiêu chí 3 và 10 mục `BACKEND.md`:

```text
Nhiệm vụ: (1) T11 chạy thử: npm ci + npm test + contract-check từng file; npm run build → client/dist; chạy G1–G11 bằng các tài khoản demo trên bản build (4173) + API (3001); khởi động lại không seed; đổi JWT_SECRET → bị đưa về đăng nhập. Sửa lỗi giao diện nằm trong file của Tuấn, ghi lỗi trong file người khác vào CHANGELOG-NOI-BO.
(2) T12: ghép BACKEND.md đủ 10 mục rubric từ docs/pa4/fragments/{phuc,minh}.md và phần của Tuấn; mỗi quy tắc R1–R9, S1–S5 có file, tên test và request kiểm tay chạy được trên seed mới.
Ràng buộc: không sửa test, contract, seed, file của Phúc/Minh; không nhập thẻ VNPay thay người dùng; không in bí mật; commit đúng tên Tuấn, không push khi chưa được đồng ý.
```

---

## Prompt 23 — Tuấn — Rubric cập nhật và công cụ contract-check chính thức (14/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn (kèm 3 file đính kèm: `PA4-rubric-express-back-end.pdf`, `contract-check.pdf`, `contract-check-README.pdf`, và đoạn thông báo của thầy về hạn mới 23/12/2026):

> thầy có update như sau huhu tự nhiên thầy dời dl cái thêm yêu cầu

> cái pdf á là cái mjs á khi tải về nó tự đổi thành pdf á

> (đính kèm `contract-check.mjs` tải từ Classroom)

> hay tui dán cái mjs vô file contrach check hiện tại luôn

> Thay và chạy tiếp

---

## Prompt 24 — Minh — Sửa giao diện thông báo đề xuất đã được thay (14/12/2026)

**Công cụ:** ChatGPT Work Mode.

Yêu cầu triển khai (do trợ lý soạn):

> Chỉnh phần lịch sử đề xuất trong CustomerChatSection để khách nhận biết lịch cũ qua ngày chụp và khung giờ. Thông báo cho đề xuất superseded cần dùng ngôn ngữ dễ hiểu, không hiển thị mã định danh kỹ thuật; giữ nguyên lịch sử và luồng phản hồi đề xuất hiện tại.

Phạm vi trợ lý tự rút ra từ rubric PA#4 (luồng client dùng API thật), `AGENTS.md`, TN §2.2 và contract chat:

```text
Nhiệm vụ: sửa thông báo lịch sử proposal có status superseded trong CustomerChatSection.jsx để khách nhận biết đề xuất bằng ngày và khung giờ chụp. Ví dụ: "Đề xuất chụp 14:00–16:00 ngày 24/10/2026 đã được thay bằng đề xuất mới." Dùng date/shoot của chính đề xuất cũ, không lấy lịch của đề xuất đang hiệu lực.
Phạm vi file khi triển khai: client/src/components/CustomerChatSection.jsx, client/tests/pa4-superseded-notice.test.mjs, brief.md, AI-LOG.md; tái sử dụng helper formatDate và hạ tầng test DOM hiện có. Chỉ chỉnh tài liệu API nếu thật sự đổi contract; dự kiến không cần thay endpoint hoặc response.
Ràng buộc: không đưa proposalId hoặc mã nội bộ vào câu hiển thị; vẫn giữ proposalId làm React key và định danh trong request. Giữ lịch sử, trạng thái superseded, ownership, current và quy tắc chỉ phản hồi proposal pending. Không sửa backend, schema, seed, API shape, dependency hoặc test cũ để làm xanh. Không đổi bố cục/CSS ngoài nhu cầu hiển thị câu này.
Định dạng: ngày Việt Nam có dd/MM/yyyy (có thể kèm thứ như helper formatDate hiện có), khung giờ giữ HH:mm–HH:mm. Không sửa helper chung chỉ để đổi cách trình bày của thông báo này. Nếu thiếu ngày hoặc giờ thì dùng phần dữ liệu có sẵn; nếu thiếu cả hai thì dùng "Đề xuất trước đã được thay bằng đề xuất mới." Không để lộ undefined, Invalid Date hoặc dùng ID làm fallback; không tự đoán lịch.
Quy trình: ghi yêu cầu UI vào tài liệu và commit docs(pa4) trước. Vì không đổi endpoint/schema, không sửa docs/api chỉ để có commit contract. Viết test R2 DOM với bundle React và API/PostgreSQL thật, chạy đỏ đúng vì thông báo còn ID/thiếu ngày, ghi kết quả rồi commit test(R2); sau đó sửa code tối thiểu, chạy xanh và commit fix(R2). Không nới/bỏ/sửa assert đã commit, không viết lại lịch sử.
Kiểm tra: tạo rồi thay đề xuất qua API; kiểm thông báo chứa ngày và giờ của đề xuất cũ, không chứa mã proposal-linh hoặc proposalId thực tế. Kiểm nhiều đề xuất cũ khác ngày nhưng cùng giờ để không nhầm lịch; giữ đề xuất mới pending có thể đồng ý và đề xuất superseded không thể phản hồi. Kiểm fallback thiếu dữ liệu ở fixture test riêng nếu cần, không đổi seed chung hay giả kết quả API trong luồng chính. Chạy client npm run test:pa4, npm run lint và npm run build; kiểm git diff -- server/test client/tests sau sửa. Ghi lệnh và kết quả thật vào AI-LOG.md, phân biệt DOM với browser thực; không ghi đã chạy đỏ/xanh khi chưa thực hiện.
```

---

## Prompt 25 — Phúc — Sửa các điểm review trước T11 chính thức (14/12/2026)

**Công cụ:** Antigravity IDE.

Yêu cầu nguyên văn:

> /plan sửa các lỗi được đề cập, lên plan trước cho tôi:
> Phúc (sửa client và contract; không ảnh hưởng điểm R/S nhưng nên sửa trước T11 chính thức)
>
> PaymentResultPage: sau khi trả đủ 70%, dòng "Còn lại:" đang trống. Nên hiện 0đ hoặc ẩn dòng.
> BookingPage.jsx và BookingPhotoGallery.jsx: bỏ mặc định mở GS-1024, vì giờ đã có trang /bookings liệt kê booking của khách.
> 07-payments.md: ví dụ lỗi 404 ghi "Không tìm thấy tài nguyên." nhưng server trả "Không tìm thấy booking.". Sửa ví dụ cho khớp, thêm một dòng ## Changes, commit dạng docs(api).
> Ghi brief.md và AI-LOG cho phần sửa này, nhớ chạy git diff -- server/test.

> tôi duyệt và đã bật docker

Phạm vi áp dụng theo thứ tự `AGENTS.md`:

```text
Nhiệm vụ: Sửa 3 điểm review của Tuấn (CHANGELOG-NOI-BO 14/12): (1) docs/api/07-payments.md khớp câu 404 "Không tìm thấy booking." + Changes (commit docs(api));
(2) client/src/pages/PaymentResultPage.jsx ẩn dòng "Còn lại:" khi đã thanh toán đủ 100% (remaining <= 0) và trỏ nút dự phòng về /bookings;
(3) client/src/pages/BookingPage.jsx & client/src/components/BookingPhotoGallery.jsx bỏ mặc định GS-1024 (và nhánh đặc thù GS-1024);
(4) kiểm tra contract-check --strict-values 07-payments.md, lint/build client, git diff -- server/test và ghi brief.md + AI-LOG.md.
```

---

## Prompt 26 — Tuấn — Kiểm phần sửa của Phúc và Minh, làm tiếp việc của Tuấn (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> Phúc và Minh tui mới pull code mới nhất về kiểm tra dùm tui xong làm tiếp việc của Tuấn hôm này và check tiến độ và công việc của 3 thành viên

---

## Prompt 27 — Tuấn — Hướng dẫn và ghi lại T11 chính thức (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Các câu hỏi nguyên văn (theo thứ tự):

> T11 chính thức với thẻ NCB thật này chạy sao ?

> (ảnh màn hình "Dữ liệu không hợp lệ." khi gõ giờ make-up `9:00–10:00`) ủa là sao

> (ảnh màn hình "Lịch không hợp lệ." khi tạo booking với Gói Tốt nghiệp Nhóm) sao nữa z

> Khỏi chụp ảnh được không nãy giờ không nói, tui kiểm thấy đúng hết á, tui kiểm thủ công bằng tay theo kịch bản bạn đề xuất á

> quá trễ rồi :)))) tui chyaj npm run seed luôn rồi nhưng up ảnh được á

Trợ lý chỉ soạn kịch bản G1–G11 + VNPay NCB + khởi động lại + đổi `JWT_SECRET`, giải thích hai lỗi trên màn hình và ghi nhật ký; Tuấn tự chạy và tự nhập thẻ.

---

## Prompt 28 — Tuấn — Link PO, bản sạch trên Node 22, build lại `client/dist` (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn:

> https://www.facebook.com/groups/wad.fit.hcmus/permalink/28572365245795609/?rdid=YSbtJgwtgVgH06lD# link po nè ghi vô cho tui và làm bản sạch trên Node 22 (máy bạn đang Node 24); build lại client/dist

---

## Prompt 29 — Tuấn — Chấm lại tự đánh giá theo template, dọn AI-LOG/brief (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5. Kèm hai file `PA4-rubric-express-back-end.pdf` và `contract-check.pdf` tải từ Classroom, và template `SELF_ASSESSMENT_REPORT.md` dán vào chat.

Yêu cầu nguyên văn (theo thứ tự):

> trc khi làm bạn đọc lại dùm tui bảng rubik và bản contract-check đã đúng trong thư mục pa4 và tool chưa tui sợ á

> dựa vào rubik bạn chấm điểm cho tui trong self assessment theo temp sau đồng thời làm sạch những phần của AI log+ ai brief nếu như như rubik iu cầu chỉ giữ phần của pa4

> tui thấy bạn trừ điểm nặng quá ở mục test trừ 2 thôi chứ nhỉ , commit thì trừ 1 thoi tại nhưng x lần sau Minh làm vẫn đúng

---

## Prompt 30 — Tuấn — Thư mục nộp bài và zip (15/12/2026)

**Công cụ:** Claude Code (desktop), Claude Opus 5.5.

Yêu cầu nguyên văn (theo thứ tự):

> Tạo cho tui 1 thư mục nọp bài được thì bạn saonj các file cần thiết nếu ko saonj dc thì kiu tui bỏ tay vào

> Ghi log tui sẽ tự nén
