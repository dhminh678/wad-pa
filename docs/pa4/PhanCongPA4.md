# PHÂN CÔNG & KẾ HOẠCH TRIỂN KHAI — PA#4: BACK END IN EXPRESS (GRADSTUDIO)

* **Hạn nộp:** ~~22:00 Thứ Tư 16/12/2026~~ → **22:00 Thứ Tư 23/12/2026** (thầy dời hạn ngày 14/12; rubric mới chỉ đổi hạn, xem `docs/pa4/PA4-rubric-express-back-end.pdf`). Nộp muộn dưới 2 giờ −20%, 2–24 giờ −50%. **Mục tiêu nội bộ nộp trước 20:00.**
* **Lịch N6–N7 ở §4 là lịch cũ** (đóng băng 15/12, nộp 16/12). Mốc đóng băng code, T11 chính thức và ngày nộp nội bộ mới: cả nhóm chốt rồi ghi vào đây.
* **Hôm nay:** Thứ Năm 10/12 = **Ngày 1 trong 7 ngày**.
* **Thành viên:** Nguyễn Anh Tuấn `23120184` · Lê Công Phúc `23120330` · Đặng Hồng Minh `24120090`
* **Đọc kèm (bắt buộc):** `docs/pa4/ThongNhatKyThuatPA4.md` — viết tắt **[TN §x]**. File này chỉ nói *ai làm gì, khi nào, ranh giới ở đâu*; chi tiết nghiệp vụ nằm ở TN.

---

## 0. Nguyên tắc kế thừa — KHÔNG làm lại từ đầu

PA#4 là bước tiếp theo của PA#3, **không phải dự án mới**. Quy ước (giống PA#3):

1. **Client giữ nguyên nền**: React/Vite, router, `AuthContext`, CSS, ảnh, các trang và component PA#3. Chỉ sửa chỗ PO/rubric buộc đổi, theo bảng bên dưới. Không dựng lại giao diện, không đổi design system.
2. **`docs/api/` giữ nguyên nền**: chỉ sửa đúng chỗ PO chốt khác PA#3 (TN §0.3, §4), ghi `## Changes`. File mới duy nhất: `07-payments.md` (tách khỏi `04-bookings.md`).
3. **`mock/` và `tools/contract-check.mjs` giữ lại** để đối chiếu hành vi và kiểm server mới. Logic nghiệp vụ trong `mock/server.mjs` (`findClash`, `holdsSchedule`, `applySchedule`, `reminderTime`…) được **đọc rồi chuyển sang server thật**, không đoán lại.
4. **Phần viết mới duy nhất là `server/`** (Express + PostgreSQL), vì PA#3 chưa có. Đó là lý do khối lượng nằm ở backend.
5. Không xóa file PA#2/PA#3 vì tên cũ; muốn gỡ thì ghi vào `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` trước (theo `AGENTS.md`).

### Bảng file client PA#3: giữ hay sửa

| File client | Việc ở PA#4 | Chủ |
|---|---|---|
| `main.jsx`, `index.css`, `App.css`, `styles.css`, `styles/*`, ảnh `public/assets/images/*` | **Giữ nguyên** (chỉ thêm CSS có phạm vi nếu cần) | — |
| `auth/{AuthContext,ProtectedRoute,roles,useAuth,authContext}` | **Giữ**; chỉ chỉnh xử lý `401` (xóa phiên, về `/login` kèm thông báo) | Tuấn |
| `api/apiClient.js` | **Giữ**; thêm xử lý `401` và hiện `fields` của server | Tuấn |
| `components/AsyncStates.jsx`, `SiteChrome.jsx`, `hooks/useResource.js` | **Giữ nguyên** | — |
| `App.jsx` | **Sửa nhỏ**: thêm route `/thanh-toan/ket-qua`, gỡ `/payments/test/:id` | Tuấn |
| `pages/HomePage.jsx` | **Sửa nhỏ**: hiển thị 6 gói + giá theo người, extras không giá | Tuấn |
| `pages/LoginPage.jsx` | **Giữ**; thêm tài khoản `customer2`, `staff3` nếu có gợi ý đăng nhập | Tuấn |
| `pages/SuperadminPage.jsx` | **Sửa nhỏ**: thêm giờ mở cửa cuối tuần | Tuấn |
| `components/staff/PreviewUploadForm.jsx` | **Sửa nhỏ**: hiện lỗi 413/400, thumbnail qua `AuthImage` | Tuấn |
| `components/AuthImage.jsx` | **Mới** (tải ảnh bằng token) | Tuấn |
| `pages/StudioPage.jsx`, `components/studio/*`, `components/workspace/*` | **Giữ bố cục**; thêm: lọc, `canCreateBooking` + lý do, chọn nhân sự/số người, đề xuất thay thế, hiện `payments`/`lateReceived` | Minh |
| `components/CustomerChatSection.jsx` | **Giữ**; thêm bí danh `current`, `packageId`/`headcount`, hiển thị đề xuất `superseded` (chủ chuyển từ Phúc sang Minh) | Minh |
| `pages/BookingPage.jsx`, `components/BookingPhotoGallery.jsx`, `api/customerEndpoints.js` | **Giữ bố cục**; đổi luồng thanh toán sang chuyển hướng cổng, thêm `PUT …/selection`, `pendingPayment`, thông báo "đã nhận cọc, lịch bị trùng" | Phúc |
| `pages/StaffPage.jsx`, `components/staff/{JobCard,previewFile}` | **Giữ**; đổi 3 trạng thái việc, hiện lý do khóa, nhãn "Booking đã hủy" | Phúc |
| `pages/TestPaymentPage.jsx` | **Thay thế** bằng `pages/PaymentResultPage.jsx` (cổng giả không còn). Giữ file trong repo cho đến khi đưa vào cleanup report | Phúc |
| `client/dist/` | **Build lại** ở Ngày 6 | Tuấn |

---

## 1. Nguyên tắc chia việc

1. **Chia theo lát cắt dọc (vertical slice), không chia theo tầng.** Mỗi người sở hữu trọn một nhóm endpoint: contract → test đỏ → code server → trang client gọi nó → phần BACKEND.md của nó. Nhờ vậy gần như không ai phải chờ ai.
2. **Chia theo thư mục.** Mỗi người chỉ sửa thư mục của mình (§2). Việc chạm vào file người khác phải nhắn trước và để **chủ file** tự sửa (hoặc chủ file cho phép bằng một dòng chat).
3. **Chỉ có ba điểm chờ thật** (§6). Mọi thứ còn lại làm song song.
4. **Phúc và Minh gánh phần nặng** (nghiệp vụ lịch/hội thoại và thanh toán/việc/nhắc lịch). **Tuấn** làm khung, auth, upload, seed, bảo mật chéo, tài liệu và đóng gói — nhiều nhưng ít rẽ nhánh nghiệp vụ.
5. **Test trước, code sau, không sửa test để qua** (rubric 7, 8, 9, 10). Quy trình ở §5 áp dụng cho cả ba.

### Tải công việc (ước lượng tương đối)

| | Endpoint | Độ phức tạp nghiệp vụ | Test | Client | Tài liệu | **Tỷ trọng** |
|---|---:|---|---|---|---|---:|
| **Minh** | 10 | **Rất cao** (trùng lịch, gợi ý giờ, máy trạng thái hội thoại, định tuyến, đổi giờ/hủy) | R1, R2, R7, R3(giá) | 3 cụm trang lớn | vừa | **~37%** |
| **Phúc** | 7 + CLI | **Rất cao** (VNPay ký/xác minh, hạn, idempotent, nhận sau hạn, việc + khóa, nhắc lịch + e-mail) | R4, R5, R6, R8, R9, R3(tiền) | 3 trang | vừa | **~37%** |
| **Tuấn** | 9 | Thấp–vừa (CRUD, JWT, upload có kiểm) | Auth, S1, S2, S3, S5, ma trận S4 | 4 trang nhỏ + build | **nặng** (BACKEND.md, brief, rules, đóng gói) | **~26%** |

---

## 2. Ranh giới thư mục (ai sở hữu gì)

| Khu vực | Chủ | Ghi chú |
|---|---|---|
| `server/package.json`, `package-lock.json`, `.env.example`, `src/{app,server,config,clock}.js`, `src/db/*`, `src/http/*`, `src/auth/*`, `src/catalogue/*`, `src/admin/*`, `src/uploads/*`, `test/helpers.js` | **Tuấn** | Cần thêm gói/cột/biến môi trường → nhắn Tuấn kèm đoạn SQL/`npm` cần; Tuấn merge trong ≤ 1 giờ làm việc |
| `src/conversations/*`, `src/scheduling/*`, `src/bookings/*` | **Minh** | |
| `src/payments/*`, `src/fulfilment/*`, `src/jobs/*`, `src/reminders/*`, `test/helpers/vnpay.js` | **Phúc** | |
| `docs/api/`: `01,02,README` — Tuấn · `03,04` + đoạn PATCH của `06` — Minh · `07-payments.md` + đoạn jobs của `05` — Phúc · đoạn upload của `05` + đoạn accounts/settings của `06` — Tuấn | theo file/đoạn | Hai người cùng một file → mỗi người một đoạn, **commit riêng**, `git pull --rebase` trước khi sửa |
| `client/src/App.jsx`, `api/apiClient.js`, `auth/*`, `pages/{Home,Login,Superadmin}Page.jsx`, `components/{AsyncStates,SiteChrome,AuthImage}.jsx`, `components/staff/PreviewUploadForm.jsx`, `vite.config.js`, `client/dist/` | **Tuấn** | Chỉ Tuấn sửa `App.jsx` (route `/thanh-toan/ket-qua`, gỡ `/payments/test/:id`) |
| `client/src/pages/StudioPage.jsx`, `components/studio/*`, `components/CustomerChatSection.jsx`, `components/workspace/*` | **Minh** | *Khác PA#3:* `CustomerChatSection` chuyển cho Minh vì endpoint chat là của Minh |
| `client/src/pages/{Booking,PaymentResult,Staff}Page.jsx`, `components/BookingPhotoGallery.jsx`, `components/staff/{JobCard,previewFile}`, `api/customerEndpoints.js` | **Phúc** | `TestPaymentPage.jsx` bị gỡ khỏi build chính thức |
| `server/test/*` | **người sở hữu quy tắc** | Mã trong tên file/test (§4 của mỗi người) |
| `docs/pa4/fragments/<tên>.md` | từng người | Phần BACKEND.md của mình; **Tuấn** ghép thành `BACKEND.md` |
| `BACKEND.md`, `brief.md`, `AGENTS.md`, `SELF_ASSESSMENT_REPORT.md`, `.gitignore`, zip | **Tuấn** | `AI-LOG.md`: mỗi người ghi **mục của mình** dưới `## PA#4` |

---

## 3. Việc của từng người

### 3.1. LÊ CÔNG PHÚC — Thanh toán · việc nhân viên · nhắc lịch · giao ảnh (nặng)

**Sở hữu quy tắc:** R4, R5, R6, R8, R9 (và R3 ở phía số tiền gửi cổng). **S4** cho endpoint của mình.

**Việc đầu tiên (30 phút đầu Ngày 1):** đăng ký sandbox VNPay (`https://sandbox.vnpayment.vn/devreg`) lấy `TmnCode` + `HashSecret`; ghi vào `server/.env` **cục bộ** và `marking.env` (không commit); chuyển `marking.env` cho Tuấn qua kênh riêng. Cài Mailpit bằng Docker để thử e-mail.

**Endpoint:**

| Endpoint | File chính |
|---|---|
| `POST /api/bookings/:id/deposit/payment` · `POST /api/bookings/:id/payments/remaining` | `payments/routes.js`, `service.js` |
| `POST /api/bookings/:id/payments/confirm` | `payments/service.js`, `vnpay.js` |
| `PUT /api/bookings/:id/selection` · `POST /api/bookings/:id/receive` | `fulfilment/*` |
| `GET /api/staff/jobs` · `PATCH /api/staff/jobs/:id` | `jobs/*` |
| CLI `npm run reminders` + hàm `runDueReminders()` | `reminders/*` |

**Hàm cho người khác dùng** (chữ ký ở [TN §5.2]): `payments.assertNoPendingPayment`, `payments.repo.listForBooking`, `jobs.service.{createForBooking,syncSchedule,lockForBooking}`, `reminders.service.{createFor,rebuildFor,cancelFor,listForBooking}`. **Giao khung có thân hàm đúng chữ ký trong Ngày 2** để Minh nối vào đổi giờ/hủy.

**Test (tên bắt đầu bằng mã, mỗi mã ≥ 1 file):**
`R3 …` (tiền gửi cổng = 54000000, body có `amount` → 400) · `R4 …` (cọc → Đã đặt lịch + việc + nhắc 13:00; lịch bị chiếm → giữ Chờ cọc + lý do; thất bại không đổi gì) · `R5 …` · `R6 …` · `R8 …` (chữ ký sai/thiếu, sai số tiền, gửi hai lần, hủy/thất bại, sau hạn, hai tab song song) · `R9 …` (SMTP giả bắt thư: có mã booking, giờ, phòng; chạy lại không gửi thêm; hủy không gửi) · `S4 …` (customer2 trả cọc/chọn ảnh GS-1024; staff3 sửa việc).

**Client:** `BookingPage` (cọc/70% → chuyển sang `gatewayUrl`; "tiếp tục giao dịch đang chờ" từ `pendingPayment`; khóa nút kèm lý do; thông báo "đã nhận cọc, lịch bị trùng"), `BookingPhotoGallery` (lưu danh sách bằng `PUT …/selection`, đếm ≤ `maxEditedPhotos`), **`PaymentResultPage` mới** (route `/thanh-toan/ket-qua`: đọc `vnp_*`, gọi `confirm`, hiện kết quả/lý do, quay về booking), `StaffPage`+`JobCard` (3 trạng thái, hiện lý do khóa, nhãn "Booking đã hủy"). Dùng `AuthImage` của Tuấn cho ảnh upload. Bàn giao trang mới cho Tuấn gắn route.

**Tài liệu của Phúc:** `docs/api/07-payments.md` (mới) + đoạn jobs trong `05-staff.md`; `docs/pa4/fragments/phuc.md` (BACKEND.md §8 *Payments and reminders*: cổng, host sandbox, thẻ/tài khoản thử, cách xác minh bằng chữ ký, cách chạy nhắc; và các hàng R4–R6, R8, R9).

### 3.2. ĐẶNG HỒNG MINH — Hội thoại · trùng lịch · booking (nặng)

**Sở hữu quy tắc:** R1, R2, R7 (và R3 ở phía giá booking). **S1** cho phần lọc/sắp xếp của mình, **S4** cho hội thoại + booking.

**Endpoint:**

| Endpoint | File chính |
|---|---|
| `GET /api/conversations` (+ `?status=`) · `POST …/messages` · `POST …/request` · `POST …/proposal` · `POST …/agree` | `conversations/*` |
| `POST /api/clash-check` | `scheduling/routes.js`, `engine.js`, `suggest.js` |
| `POST /api/bookings` · `GET /api/bookings` (+ `?status=&sort=`) · `GET /api/bookings/:id` · `PATCH /api/bookings/:id` | `bookings/*` |

**Ưu tiên bên trong (để mở khóa Phúc):** (1) `scheduling.checkSlot` + R1 **trước 12:00 Ngày 2**; (2) `bookings.view.toView` đủ trường; (3) rồi mới đến máy trạng thái hội thoại, định tuyến `current`, đề xuất `superseded`, đổi giờ/hủy với khóa [TN §2.2–2.4].

**Test:** `R1 …` (09:00 gọi tên Mai & 08:00–12:00 + có gợi ý 13:00–14:00/14:00–16:00; `Đã đặt lịch` chặn, `Chờ cọc` không chặn; kề nhau OK; ngoài giờ mở cửa; booking không makeup) · `R2 …` (pending → 409; agreed → 201; superseded → 409) · `R3 …` (giá/cọc/còn lại; body có `price` → 400; per_person × headcount) · `R7 …` (đổi giờ trùng → 409; hủy nhả người+phòng; đang có khoản chờ → 409; `PATCH {status}` → 409; đã hoàn thành → 409) · test chat: định tuyến `current`/id cụ thể/đã có booking → hội thoại mới · `S4 …` (linh tạo/đổi/hủy booking; customer2 đọc hội thoại của Linh).

**Client:** `StudioPage` + `components/studio/*` (danh sách hội thoại có lọc, chat, `canCreateBooking` + lý do khóa, clash-check hiện lý do + gợi ý, gửi đề xuất thay thế, tạo booking có chọn nhân sự/số người, quản lý booking: đổi giờ/hủy/link, hiện `payments`, `lateReceived`) và `CustomerChatSection` (bí danh `current`, form yêu cầu có `packageId`/`headcount`, hiện đề xuất đã `superseded`).

**Tài liệu của Minh:** `docs/api/03-chat.md`, `04-bookings.md`, đoạn PATCH của `06-admin.md`; `docs/pa4/fragments/minh.md` (các hàng R1, R2, R7, R3-giá + mô tả mô hình dữ liệu lịch/hội thoại cho §4).

### 3.3. NGUYỄN ANH TUẤN — Khung · auth · upload · seed · bảo mật chéo · đóng gói (nhẹ hơn về nghiệp vụ)

**Sở hữu:** tiêu chí 4 (cấu trúc/DB/seed), 5 (JWT/vai trò), 8 (brief + rules), phần lớn 6 (S1, S2, S3, S5), tiêu chí 3 (chạy trọn luồng trên client build) và gói nộp.

**Giao theo thứ tự (hạn chót từng mục):**

| # | Giao | Hạn | Ai đang chờ |
|---|---|---|---|
| T1 | `AGENTS.md` (luật cho trợ lý: stack + danh sách **never**) và `brief.md` bản chung ("prompt khung" §5.3) | Ngày 1, 11:00 | cả nhóm dùng cho lần gọi AI đầu |
| T2 | **Khung server** `chore(server): scaffold` (§2 của TN: config, db, http, auth, app.js mount mọi router rỗng, `helpers.js`, `schema.sql` Phụ lục A, `npm test`/`seed`/`start` chạy được) | **Ngày 1, 14:00** | Phúc, Minh chạy test thật |
| T3 | `seed.js` + `seedData.js` đúng [TN §7] (7 tài khoản, `conv-linh`, `GS-1001/2/3`, catalogue 6 gói, settings, Mai bận 08:00–12:00) | Ngày 1, 20:00 | mọi test dùng seed |
| T4 | Auth: login/logout/`jti` thu hồi, `requireRole`, test ma trận 401/403 (không token, secret khác, `alg:none`, hết hạn, sửa payload, sai vai trò, đăng ký **không** nhận `role`) | Ngày 2, 12:00 | tiêu chí 5 |
| T5 | `catalogue`, `admin/accounts`, `admin/settings` (có `weekend*`) | Ngày 2 | Minh đọc giờ mở cửa qua `settings` (Tuấn giao `admin.repo.getSettings()` trong T2) |
| T6 | **Upload S5**: `POST …/photos/preview`, `GET …/photos/:photoId/file`, `sniff.js`, `storage.js`, test `S5 …` (1 byte quá cỡ; HTML tên .jpg; JPEG tên `../../index.js`; quyền xem file) | Ngày 3 | Phúc (gallery), tiêu chí 6 |
| T7 | Test ma trận **S4** (khách ↔ booking/hội thoại/ảnh, staff ↔ việc/preview, Admin ↔ Superadmin, không token mở file) + **S1** (payload `' OR '1'='1`, `'; DROP TABLE users; --`, `{"$ne":null}` tại login/`status`/`sort`/mọi `:id`) + **S2** (khởi động không `JWT_SECRET`, `git log -p --all` tìm bí mật) + **S3** (`Origin: http://attacker.example`) | Ngày 3–4 (đỏ → xanh cùng các module hoàn tất) | tiêu chí 6 |
| T8 | Client: `apiClient` (401 → xóa phiên + chuyển `/login` kèm thông báo; hiện `fields` của server), `AuthImage`, `LoginPage`, `SuperadminPage` (giờ cuối tuần), `HomePage` (6 gói + thông tin theo người), `PreviewUploadForm` (hiện lỗi 413/400), `App.jsx` route mới | Ngày 3–4 | Phúc, Minh dùng `AuthImage` (Tuấn giao **`AuthImage` trong Ngày 2**) |
| T9 | Rà soát chéo: `grep` mọi `query(` có nối chuỗi; mọi `process.env` ngoài `config.js`; mọi `.env`/khóa trong lịch sử | Ngày 5 | tiêu chí 6 (S1, S2) |
| T10 | `docs/api/{01,02,README}` + đoạn upload/accounts/settings; gộp `## Changes` | Ngày 1 (01, 02, README) · Ngày 3 (phần còn lại) | contract-check |
| T11 | `npm run build` → `client/dist/` mới; **chạy trọn G1–G11** bằng 7 tài khoản; khởi động lại không seed; đổi `JWT_SECRET` → mở trang → bị đưa về đăng nhập | Ngày 6 | tiêu chí 3 |
| T12 | `BACKEND.md` (10 mục) ghép từ fragments, `SELF_ASSESSMENT_REPORT.md`, bản sạch + zip + tên file đúng | Ngày 6–7 | nộp |

**Test của Tuấn:** `AUTH …` (ma trận trên), `S1`, `S2`, `S3`, `S4` ma trận, `S5`; ngoài ra kiểm `catalogue`, `settings` (400 khi giờ sai), `accounts` (409 e-mail trùng).

---

## 4. Lịch 7 ngày

| Ngày | Tuấn | Phúc | Minh |
|---|---|---|---|
| **N1 · T5 10/12** | T1 → T2 (14:00) → T3 (20:00); contract `01,02,README` | Đăng ký VNPay; viết `07-payments.md` + `05` (jobs) → commit; **test đỏ** R8, R4 (không cần khung để viết, chỉ cần chữ ký `helpers.js`); từ 14:00 chạy test thấy đỏ | Viết `03-chat.md`, `04-bookings.md`, đoạn PATCH `06` → commit; **test đỏ** R1, R2; từ 14:00 chạy test thấy đỏ |
| **N2 · T6 11/12** | T4 (12:00), `AuthImage`, T5; `GET /settings` cho Minh | `vnpay.js` (ký/xác minh) + `payments` start/confirm → R8 xanh; giao khung hàm cho Minh | **`checkSlot` + R1 xanh (trước 12:00)** → conversations (messages/request/proposal/agree) |
| **N3 · T7 12/12** | T6 upload S5, đoạn `05` upload; client T8 (apiClient, Login, Superadmin) | Cọc thành công → việc + nhắc (R4 xanh); jobs GET/PATCH + khóa; R9 e-mail + CLI | `bookings` create/get/list (R2, R3) → R7 (đổi giờ, hủy, khóa) |
| **N4 · CN 13/12** | T7 ma trận S4/S1/S3 viết xong (đỏ→xanh theo module); T8 còn lại | `selection` + `remaining` + `receive` (R5, R6); client BookingPage + PaymentResultPage | Client StudioPage + CustomerChatSection; hoàn thiện R7; `lateReceived` hiển thị cho Admin |
| **N5 · T2 14/12** | T9 rà soát; chạy `contract-check` từng file trên seed mới, ghi lỗi vào kênh chung | Client StaffPage/Gallery; thử **cổng sandbox thật** 1 lần cọc + 1 lần 70% | Khớp contract-check cho `03,04,06`; sửa lỗi |
| **N6 · T3 15/12** | **18:00 đóng băng code server.** T11 build + chạy trọn luồng; T12 bắt đầu | Fragment BACKEND.md; AI-LOG; sửa lỗi blocker | Fragment BACKEND.md; AI-LOG; sửa lỗi blocker |
| **N7 · T4 16/12** | Bản sạch (`npm ci --ignore-scripts`, `npm test`, seed, start, contract-check); zip; **nộp ≤ 20:00** | Hỗ trợ bản sạch; kiểm AI-LOG | Hỗ trợ bản sạch; kiểm AI-LOG |

> **Cảnh báo lịch:** N1 phải kịp xong khung (T2) và seed (T3); nếu trễ quá 18:00 N1, Phúc và Minh vẫn viết contract + test (không lệ thuộc), nhưng N2 sẽ bị đẩy. Đây là điểm rủi ro số 1 — Tuấn ưu tiên T2 trước mọi thứ khác (kể cả T1 nếu cần).

---

## 5. Quy trình bắt buộc (git, test, AI)

### 5.1. Git

* Đặt danh tính **trước commit đầu**: `git config user.name "…"` và `git config user.email "…"` (zip mang theo định danh này, và lịch sử là bằng chứng chia điểm).
* Một nhánh `main` chung, commit nhỏ, `git pull --rebase` trước khi push, **không force-push, không squash, không viết lại lịch sử**. Rubric đọc **mọi nhánh, mọi commit**; commit đã đưa bí mật lên thì **không thể xóa** → chỉ `.env.example` có placeholder, **`marking.env` và `.env` nằm trong `.gitignore` từ N1** (Tuấn thêm).
* Tiền tố: `docs(api): …` · `test(R4): …` · `feat(R4): …` · `fix(R4): …` · `chore: …`. Mỗi quy tắc/tài nguyên có commit riêng, nói rõ đổi gì (không "update").
* **Trình tự cho mỗi quy tắc: `docs(api)` → `test(Rx)` (đỏ) → `feat(Rx)` (xanh).** Commit **trước** mỗi lần hỏi trợ lý để mỗi thay đổi của nó là một diff riêng.

### 5.2. Test trước (tiêu chí 7)

1. Viết test cho **một** quy tắc, tên bắt đầu bằng mã (`R4 deposit re-checks the slot`).
2. Chạy, **xem nó đỏ vì đúng lý do** (không phải vì lỗi import hay 404 mà test chấp nhận). Một test chỉ pass được vì endpoint chưa tồn tại (404 nằm trong tập mã chấp nhận) **không** tính là viết trước — đặt luôn request *thành công* vào cùng test.
3. Commit `test(R4): …`.
4. Nhờ trợ lý viết code. Sau đó **`git diff -- server/test`**: mọi thay đổi test mà mình không yêu cầu → từ chối và ghi vào AI-LOG (mục Rejected).
5. Không `.skip`, `.only`, `todo`; không nới điều kiện assert. Quy tắc đổi thật thì đổi contract + AI-LOG trước.
6. `npm test` chạy **tuần tự** trên DB rỗng riêng (`gradstudio_test`), offline.

### 5.3. Khung prompt gửi trợ lý (dán vào `brief.md`; thay `<…>`)

```text
Dự án GradStudio, server Express 5 + PostgreSQL 17 trong server/. Đọc docs/api/, docs/pa4/ThongNhatKyThuatPA4.md, AGENTS.md.
Nhiệm vụ: <một quy tắc/endpoint>. Phạm vi file: <thư mục của mình>.
Ràng buộc: contract trong docs/api/ là chuẩn; quy tắc R1–R9 và năm lỗi S1–S5 của rubric PA#4 là ràng buộc cứng.
Thứ tự: test đã viết và commit (đang đỏ) → viết code cho đến khi test xanh. KHÔNG sửa test, contract hay seed để cho qua — nếu thấy không thể, dừng lại và báo.
Thư viện: express, pg, bcryptjs, jsonwebtoken, zod, multer, nodemailer. KHÔNG thêm gói có install script (kiểm bằng npm view <gói> scripts).
Biến môi trường chỉ đọc trong src/config.js và phải có trong .env.example (placeholder). Không đặt bí mật/fallback trong code.
Mọi truy vấn dùng tham số $1,$2; tên cột sort/filter qua danh sách trắng. Không nối chuỗi SQL.
Kiểm tra xong bằng: npm ci --ignore-scripts, npm test, npm run seed, các check trong BACKEND.md.
```

### 5.4. AI-LOG (tiêu chí 9 — 10 điểm)

Mỗi tác vụ giao trợ lý = **một mục** dưới `## PA#4`: *Tool, Request, Changed, Rejected, Checked*. **Mỗi người ≥ 2 mục ghi lỗi trợ lý đã làm sai**, test hoặc request nào bắt được, và đã nói gì để sửa (ví dụ: *"`GET /api/bookings/:id` trả mọi booking; test S4 với customer2 nhận 200; yêu cầu thêm kiểm chủ sở hữu trong truy vấn"*). Ghi rõ lần `git diff -- server/test` và test nào bị từ chối chỉnh. Ghi **ngay sau** mỗi tác vụ, không bù về sau (bù về sau bị chấm thấp).

### 5.5. Review chéo (mỗi ngày 15 phút)

Mỗi người đọc **`git diff -- server/test`** của người kia một lần mỗi ngày (tìm test bị nới/xóa), và chạy `npm test` trên `main` mới nhất. Thấy lỗi → nhắn chủ module, không sửa hộ.

---

## 6. Ba điểm chờ và cách gỡ

| Điểm chờ | Ai chờ ai | Cách gỡ |
|---|---|---|
| **W1** Khung server | Phúc, Minh chờ Tuấn (N1 14:00) | Trước giờ đó họ làm contract + viết test (chỉ cần chữ ký `helpers.js` trong [TN §8.2]). Khung có đủ hàm trong [TN §5.2] dưới dạng stub trả giá trị an toàn |
| **W2** `scheduling.checkSlot` | Phúc chờ Minh (N2 12:00) | Phúc code `confirm` với stub `{ok:true}`, viết test "lịch bị chiếm" bằng cách tự chèn booking `Đã đặt lịch` trùng bằng `sql()`; ghép thật khi Minh xong |
| **W3** `bookings.view.toView` | Phúc/Tuấn chờ Minh | Khung của Tuấn đã có `toView` tối thiểu (các trường cũ); Minh thêm trường mới theo [TN §2.4] mà **không đổi tên trường đã có** |

**Giao tiếp:** thay đổi chữ ký hàm/seed/schema/biến môi trường → nhắn kênh chung *trước* khi sửa, nêu trường nào đổi; ghi lại vào `docs/pa4/CHANGELOG-NOI-BO.md` một dòng (ai, gì, vì sao).

---

## 7. Định nghĩa "xong" cho từng người

* [ ] Mọi endpoint của mình trong `docs/api/` trả đúng ví dụ **trên seed mới** (`node tools/contract-check.mjs --only <file>` sau mỗi lần `npm run seed`; file nào cần trạng thái ngoài seed thì có dòng nêu rõ dưới `## Changes`).
* [ ] Mỗi quy tắc của mình có ≥ 1 test đúng tên mã, commit đỏ trước, xanh sau, không bị nới.
* [ ] Body/path/query kiểm trước khi dùng; sai → `400` kèm `fields`; `404` cho id không có; JSON hỏng → `400`; không đường nào ra `500` hay stack.
* [ ] Truy vấn tham số hóa; không `process.env` ngoài `config.js`; không bí mật trong code/lịch sử.
* [ ] Client của mình chạy trên API thật (không còn gọi mock), `401` về đăng nhập có thông báo, lý do của server hiện lên màn hình.
* [ ] `fragments/<tên>.md` có: hàng bảng quy tắc (file thực thi, tên test, request mẫu dạng cặp http hoặc `curl`) và phần mô hình dữ liệu của mình.
* [ ] AI-LOG đủ mục, ≥ 2 mục có lỗi trợ lý; `brief.md` có các prompt thật của mình.

---

## 8. Rủi ro và phương án

| Rủi ro | Mức | Phương án |
|---|---|---|
| Không lấy được sandbox VNPay hoặc chữ ký lệch | Cao | Phúc làm `signVnpay` + `verify` theo mẫu Node chính thức của VNPay và kiểm bằng bộ tham số đã biết kết quả; nếu sandbox từ chối đăng ký trong N1, báo cả nhóm **ngay** để đổi cổng (PayOS/Stripe) trước khi code nhiều |
| Hai người cùng sửa một file contract | Trung bình | Tách `07-payments.md`; file chung (`05`, `06`) chia theo đoạn, commit riêng, `pull --rebase` |
| Trợ lý sửa test để qua | Cao | §5.2 bước 4; review chéo §5.5 |
| Seed không tái lập (chạy hai lần ra trạng thái khác) | Trung bình | `seed.js` xóa/tạo lại schema + `RESTART` sequence; có test chạy seed hai lần và so sánh |
| `npm ci --ignore-scripts` hỏng vì gói có install script | Trung bình | Chạy lệnh này trên bản sạch **mỗi ngày** từ N2 |
| Giờ trong ví dụ (24/10/2026 đã qua) làm hỏng quy tắc theo "hôm nay" | Trung bình | Không có quy tắc nào so với hôm nay trừ nhắc lịch (dùng `APP_NOW`); `realNow()` chỉ cho hạn thanh toán |
| Lệch múi giờ ở nhắc lịch | Trung bình | Mọi so sánh bằng thời điểm tuyệt đối; `date+HH:MM` quy đổi bằng `studioInstant()` cố định `+07:00` |
| Container 1 GB bộ nhớ: upload 10 MB nhiều file | Thấp | `multer` memoryStorage chỉ 1 file/request, ghi ra đĩa rồi giải phóng |
| Quên chuyển `marking.env` | Cao (R8 = 0) | Phúc xác nhận với Tuấn bằng danh sách biến trước 15/12; Tuấn kiểm tra có file trước khi nộp |
