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


## Prompt 17 — Kiểm tra thứ tự commit PA#4 (13/12/2026)

Repo áp dụng: `https://github.com/nguyenanhtuan2702/gradstudio-pa2-repo.git` theo chỉ định nguồn làm việc chính của người dùng. Yêu cầu thực tế trong chat:

```plaintext
Kiểm tra lỗi thứ tự commit PA#4:

Đọc AGENTS.md, docs/pa4/PhanCongPA4.md và phần quy trình Git/test trong docs/pa4/ThongNhatKyThuatPA4.md trước khi làm.

Vấn đề cần xác minh:
Commit e611471 có dấu hiệu gộp contract, test và implementation vào cùng một commit, trong khi quy định yêu cầu:
docs(api) → test chạy đỏ đúng lý do → code làm test xanh.

Yêu cầu:
1. Fetch lịch sử mới nhất, kiểm tra các nhánh và nội dung commit thực tế. Nếu clone shallow thì tải đủ lịch sử cần thiết.
2. Chỉ rõ nhóm file nào được thêm/sửa cùng commit, và lịch sử hiện có chứng minh được hay chưa chứng minh được quy trình test-first.
3. Kiểm tra xem có các commit gốc tách riêng trên nhánh khác không; nếu có, dẫn hash và nhánh làm bằng chứng.
4. Cập nhật AI-LOG.md trung thực về phần bằng chứng còn thiếu. Không ghi rằng đã test đỏ nếu chưa có kết quả xác minh.
5. Với các sửa lỗi tiếp theo, thực hiện thật theo thứ tự: viết test → chạy đỏ → commit test → sửa code → chạy xanh → commit code.

Ràng buộc:
- Không rebase, reset, amend, force-push hoặc viết lại lịch sử đã chia sẻ.
- Không tách lại code đã hoàn thành để giả lập lịch sử test-first.
- Không đổi tác giả hoặc thời gian commit.
- Không sửa, nới hoặc bỏ test để làm xanh.
- Không thay đổi chức năng ngoài phạm vi kiểm tra này.

Báo cáo rõ: phát hiện, bằng chứng commit, tài liệu đã cập nhật và những điểm không thể khắc phục bằng lịch sử hiện có.
```

---

## Prompt 18 — Ngăn deadlock giữa chat và tạo booking (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

**Chỉ dẫn triển khai do trợ lý soạn cho tác vụ này; không phải yêu cầu nguyên văn:**

```text
Đọc AGENTS.md, rubric PA#4, PhanCongPA4 §3.2 và ThongNhatKyThuatPA4 §2.2, §5.2, §8 trước khi sửa. Kiểm tra luồng resolveForWrite trong conversations/repo.js và createBooking/insert trong bookings: chat giữ khóa users rồi đợi conversation, còn create giữ conversation rồi INSERT cần khóa ngoại users. Sửa đúng tranh chấp này, giữ transaction, ownership và việc hai tin đầu cùng khách dùng một thread.

Thực hiện docs → test đỏ → code thật: bổ sung bảo đảm chat 200 và create 201 khi cùng hội thoại vào docs/api/03-chat.md, 04-bookings.md, thêm Changes và commit docs(api). Viết test R2 gửi HTTP thật tới Express/PostgreSQL riêng, điều phối tại các khóa thực để tái hiện ổn định, không giả kết quả SQL/HTTP. Chạy thấy đỏ vì một request 500/deadlock; lưu kết quả thật và commit test(R2) trước khi sửa production. Sau đó chọn khóa tương thích với kiểm khóa ngoại mà vẫn tuần tự hóa định tuyến theo khách; không bắt rồi nuốt deadlock, không bỏ khóa/kiểm quyền và không sửa module của thành viên khác.

Chạy lại test mới cùng các test R2 về current, hai tin đầu và hai create đồng thời; kiểm dữ liệu chat/booking chỉ ghi một lần. Chạy git diff -- server/test sau sửa để chứng minh test đã commit không bị đổi. Ghi lệnh và kết quả đỏ/xanh thật vào AI-LOG.md, không viết lại lịch sử, không thêm Co-authored-by và chỉ commit bằng user.name/user.email đã được cung cấp.
```

---

## Prompt 19 — Đồng bộ hội thoại current giữa màn hình và đích gửi (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

**Chỉ dẫn triển khai do trợ lý soạn cho tác vụ này; không phải yêu cầu nguyên văn:**

```text
Đọc AGENTS.md, rubric PA#4 và TN §2.2; kiểm tra GET conversations, resolveForWrite(current) và CustomerChatSection. Tái hiện hai hội thoại chưa có booking: A có tin cũ, B có tin mới, Admin đề xuất vào A làm updated_at của A mới hơn. Màn hình current phải hiển thị B theo tiêu chí tin nhắn mới nhất và gửi đúng thread đang thấy; không được hiển thị A rồi lưu tin vào B.

Commit docs(api) trước: mô tả rõ thời điểm tin nhắn mới nhất, chỉ fallback updated_at nếu thread chưa có tin, id làm tie-break; bổ sung Changes và quy tắc client ghim id đang hiển thị khi gửi, giữ current khi chưa có thread. Viết test R2 gửi HTTP thật để so danh sách với định tuyến sau đề xuất, cùng test DOM chạy client thật trên API/PostgreSQL. Test DOM cần cả tình huống B đang hiển thị nhưng A có tin mới từ nơi khác trước khi gửi chat/yêu cầu. Chạy các test đỏ vì sai thứ tự/sai đích; ghi lỗi thực tế và commit test trước code.

Sau đó đồng bộ thứ tự SQL và ghim thread hiển thị cho thao tác gửi; giữ scope customer từ token, lọc status và các quy tắc thread đã có booking/hoàn thành, không thêm mock vào production. Chạy lại test mới, test R2/S4 liên quan, lint/build. Không sửa assert để xanh; kiểm git diff -- server/test và client/tests sau sửa. Ghi bằng chứng đỏ/xanh, dependency kiểm thử nếu có và giới hạn DOM khác trình duyệt thực vào AI-LOG.md; không sửa lịch sử hay chức năng ngoài lỗi này.
```

---

## Prompt 20 — Đồng bộ gói và số người khi tạo booking (13/12/2026)

**Công cụ:** ChatGPT Work Mode.

**Chỉ dẫn triển khai do trợ lý soạn cho tác vụ này; không phải yêu cầu nguyên văn:**

```text
Đọc AGENTS.md, rubric PA#4, TN §2.2/§2.4/§2.5 và contract chat/booking. Kiểm tra SchedulePanel, callback onProposal của StudioPage, BookingForm và useSubmitForm: server cập nhật request.packageId khi gửi đề xuất đổi gói, nhưng client chỉ thay proposal, còn initialValues của form chỉ được dùng lần đầu. Sửa việc giữ gói/số người cũ, không bỏ kiểm tra 409 gói không khớp ở server.

Làm docs → test đỏ → code: cập nhật docs/api/03-chat.md, 04-bookings.md và Changes để ghi rõ cách client đồng bộ gói/headcount, giữ proposal response hiện có; commit docs(api). Thêm test DOM chạy bundle React thật với API/PostgreSQL thật: request Premium → Admin đổi sang Chân dung → pending khóa tạo booking → khách agree → cập nhật hội thoại → POST booking 201 bằng đúng gói và tiền server. Thêm tình huống headcount đổi nhưng proposalId giữ nguyên: form phải nhận số người mới; refresh không đổi request phải giữ giá trị đang nhập. Chạy đỏ vì form vẫn dùng dữ liệu cũ, lưu kết quả và commit test(R2) trước production.

Sau đó đồng bộ request.packageId khi nhận đề xuất thành công và đồng bộ form theo dữ liệu gói/headcount thay đổi có chủ đích; không reset form ở mọi render, không can thiệp useSubmitForm dùng chung nếu không cần. Giữ lựa chọn nhân sự, khóa canCreateBooking, cách hiển thị lỗi và giá tính phía server; không gửi trường tiền/status. Chạy test mới, toàn bộ server npm test, client test:pa4/lint/build và contract liên quan trên seed mới. Giữ nguyên test đã commit, ghi lệnh/đỏ/xanh và giới hạn kiểm thử vào AI-LOG.md; không sửa lịch sử hay các phần ngoài ba lỗi được giao.
```
