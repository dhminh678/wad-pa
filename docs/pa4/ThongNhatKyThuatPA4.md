# BIÊN BẢN THỐNG NHẤT KỸ THUẬT & NGHIỆP VỤ — PA#4 (GRADSTUDIO BACK END IN EXPRESS)

* **Môn học:** CSC13008 — Phát triển ứng dụng Web (CQ2024/31)
* **Cột mốc:** PA#4 — Back end in Express (7% điểm môn, 100 điểm). **Hạn nộp: 22:00 Thứ Tư 16/12/2026.**
* **Nhóm:** Nguyễn Anh Tuấn `23120184` · Lê Công Phúc `23120330` · Đặng Hồng Minh `24120090`
* **Phiên bản:** 10/12/2026 — tổng hợp từ rubric PA#4, brief mới, repo PA#3 hiện tại và **toàn bộ** hỏi đáp PO (Bài 1–9, xem §0.2).

> **Cách dùng tài liệu này.** Mọi thành viên và mọi lần nhờ trợ lý AI viết code phải coi file này là nguồn sự thật. Khi file này mâu thuẫn với `docs/api/` cũ (PA#3) thì **file này thắng**, và người phụ trách sửa `docs/api/` cho khớp **trước khi** viết code (contract-first, ghi `## Changes`). Phần nhóm tự quyết (PO để ngỏ) được đánh dấu **[NHÓM]**; phần PO đã chốt được đánh dấu bằng mã nguồn, ví dụ **[B4.4]** = Bài 4, câu 4.
>
> **Đóng băng quyết định.** Theo brief §6, câu trả lời PO đăng sau Thứ Sáu 11/12 không áp dụng cho PA#4. Mọi điều chưa rõ sau thời điểm đó: nhóm tự quyết, ghi vào BACKEND.md §9 (PO decisions) và §10 (Not done).

---

## 0. Nguồn và quy ước đọc

### 0.1. Bốn nguồn

1. `PA4-rubric-express-back-end.pdf` — 10 tiêu chí, R1–R9, S1–S5.
2. `GradStudio-final-project-brief.pdf` — luồng G1–G11, ví dụ GS-1024.
3. Repo hiện tại (sau PA#3): `docs/api/` (24 endpoint, 57 ví dụ), `mock/server.mjs`, `client/` (React), `tools/contract-check.mjs`.
4. Hỏi đáp PO.

### 0.2. Mã nguồn PO dùng trong tài liệu

| Mã | Nội dung | Mã | Nội dung |
|---|---|---|---|
| **B1** | 10 câu: Superadmin, trạng thái việc, hủy booking, hội thoại Hoàn thành, đổi lịch, giá, thanh toán thất bại, hai khách cùng cọc, đổi ảnh, trang phục | **B6** | Nhắc lịch GS-1024; Makeup/Thuê trang phục theo gói |
| **B2** | 5 câu: trả 70% "sau buổi chụp", hủy → hội thoại, từ chối giờ, gói dịch vụ, nối hội thoại | **B7** | Booking không có makeup; lý do trùng 09:00 |
| **B3** | 3 câu: số người Kỷ yếu, "hội thoại gần nhất", đề xuất thay thế | **B8** | Giao dịch thứ hai khi còn hạn; cọc xong lịch bị chiếm; "nhận sau hạn" |
| **B4** | 13 câu Phần I–IV: thanh toán, lịch, công việc, nhắc lịch | **B9** | Staff chuyển việc khi khách đang trả 70%; 14:14/14:17; khách đổi yêu cầu |
| **B5** | Thời hạn thanh toán 15 phút cho cả cọc và 70% | | |

### 0.3. Bảy điểm đã sửa so với contract PA#3

PO đã chốt các điều sau, **khác** với `docs/api/` hiện tại. Đây là lý do chính phải sửa contract trước:

| # | PA#3 (cũ) | PA#4 (mới) | Nguồn |
|---|---|---|---|
| 1 | Hủy booking: giữ `status`, thêm `cancelled:true` | `status = "Đã hủy"` (4 trạng thái booking). `cancelled` chỉ còn là trường suy ra (`status==="Đã hủy"`) để client cũ không vỡ | B1.3 |
| 2 | Việc của nhân viên: `Đã phân công` | `Chưa bắt đầu` → `Đang làm` → `Hoàn thành`, chuyển theo thứ tự bất kỳ, có khóa | B1.2, B4.8 |
| 3 | Hủy booking xóa việc khỏi danh sách nhân viên | Việc **vẫn hiện**, kèm chữ "Booking đã hủy", không cập nhật được, không tính lịch bận | B4.8 |
| 4 | Xác nhận thanh toán: client gửi `{result:"success"}` | Client chuyển **nguyên tham số có chữ ký** của cổng; server tự xác minh. Client không bao giờ quyết kết quả | rubric R8 |
| 5 | Đề xuất giờ luôn là `proposal-linh` | Đề xuất mới **thay** đề xuất cũ (cũ → `superseded`) | B3.3, B4.5 |
| 6 | Giờ mở cửa 1 cặp `openingTime/closingTime` | Ngày thường và cuối tuần khác nhau (thêm `weekend*`) | B4.4 |
| 7 | Extras có giá (Makeup 300.000đ) | Extras **không có giá riêng**; giá booking = giá gói | B1.6, B6.2 |

---

## 1. Kiến trúc và ràng buộc chung

### 1.1. Stack chốt **[NHÓM]**

| Hạng mục | Quyết định | Lý do |
|---|---|---|
| Runtime | Node 22 (khớp `node:22-slim` của máy chấm) | |
| Framework | `express` **^5** | Hàm async tự chuyển lỗi vào error handler, ít `try/catch` lặp |
| Database | **PostgreSQL 17**, driver `pg` | Rubric: mặc định PostgreSQL; `pg` thuần JS, không install script |
| Mật khẩu | `bcryptjs` (**không** `bcrypt` native) | `npm ci --ignore-scripts` |
| JWT | `jsonwebtoken`, **HS256 cố định** (`algorithms:["HS256"]` khi verify) | Chặn `alg:none` |
| Validate | `zod` + wrapper `validate()` của Tuấn (§5) | Một thông điệp cho mỗi trường |
| Upload | `multer` (memoryStorage + `limits`) + tự kiểm byte đầu | Không dùng `file-type`/`sharp` |
| E-mail | `nodemailer` | Trỏ vào Mailpit khi chấm |
| Test | `node:test` + `fetch` có sẵn (không `supertest`) | Gửi HTTP thật tới `app.listen(0)` |
| Cổng thanh toán | **VNPay sandbox** **[NHÓM]** | Xác minh được bằng chữ ký HMAC-SHA512 trên kết quả trả qua trình duyệt (không cần webhook), có `vnp_ExpireDate` để khớp B4.2/B5 |

**Quy tắc gói:** trước khi thêm bất kỳ package nào, chạy `npm view <pkg> scripts` và bảo đảm không có `install`/`preinstall`/`postinstall`. Sau khi thêm phải chạy được `npm ci --ignore-scripts`. Không thêm package nếu chưa nhắn cả nhóm (giữ `package-lock.json` ít xung đột).

### 1.2. Cấu trúc thư mục

```text
server/
├── package.json, package-lock.json, .env.example
├── src/
│   ├── server.js            # điểm vào: nạp config, DỪNG nếu thiếu JWT_SECRET, app.listen(PORT)
│   ├── app.js               # lắp Express: middleware chung + mount router của các module (CHỈ Tuấn sửa)
│   ├── config.js            # DUY NHẤT nơi đọc process.env
│   ├── clock.js             # realNow(), appNow(), studioInstant(date, "HH:MM")
│   ├── db/{pool.js, tx.js, schema.sql, seed.js, seedData.js}
│   ├── http/{errors.js, errorHandler.js, validate.js, ids.js, money.js, timeRange.js}
│   ├── auth/{routes.js, middleware.js, jwt.js, passwords.js}        # Tuấn
│   ├── catalogue/routes.js                                          # Tuấn
│   ├── admin/{routes.js, repo.js}                                   # Tuấn  (tài khoản Admin, settings)
│   ├── uploads/{routes.js, sniff.js, storage.js}                    # Tuấn  (ảnh preview + phục vụ file)
│   ├── conversations/{routes.js, service.js, repo.js}               # Minh
│   ├── scheduling/{routes.js, engine.js, hours.js, suggest.js}      # Minh  (clash-check, R1)
│   ├── bookings/{routes.js, service.js, repo.js, view.js}           # Minh
│   ├── payments/{routes.js, service.js, repo.js, vnpay.js}          # Phúc
│   ├── fulfilment/{routes.js, service.js}                           # Phúc  (chọn ảnh, trả 70%, nhận ảnh)
│   ├── jobs/{routes.js, service.js, repo.js}                        # Phúc
│   └── reminders/{service.js, repo.js, mailer.js, cli.js}           # Phúc
├── test/
│   ├── helpers.js           # Tuấn (§8.2)
│   ├── helpers/vnpay.js     # Phúc: ký kết quả giả bằng chính thuật toán + secret thử nghiệm
│   └── R1-….test.js … S5-….test.js
(thư mục ảnh upload nằm NGOÀI server/src/ — UPLOAD_DIR, mặc định ../uploads, đã .gitignore)
```

Mỗi module export một `router` (hoặc hàm) có **tên cố định** (§5.2). `app.js` chỉ import và mount, nên sau khi Tuấn commit khung thì **không ai khác sửa `app.js`**.

### 1.3. Biến môi trường (`.env.example` — mọi biến server đọc, giá trị là placeholder)

| Biến | Giá trị mẫu | Ghi chú |
|---|---|---|
| `PORT` | `3001` | |
| `DATABASE_URL` | `postgres://user:pass@localhost:5432/gradstudio` | Cách duy nhất tìm DB |
| `JWT_SECRET` | *(để trống)* | Thiếu → `server.js` in thông báo và `process.exit(1)`. **Cấm** fallback `\|\| 'secret'` |
| `JWT_EXPIRES_IN` | `8h` | ≤ 24h |
| `BCRYPT_ROUNDS` | `10` | test đặt `4` |
| `CORS_ORIGIN` | *(trống)* | Trống = không gửi header CORS. Có giá trị = so khớp **chính xác**, không bao giờ `*` |
| `UPLOAD_DIR` | `../uploads` | Ngoài `server/src/` |
| `MAX_UPLOAD_BYTES` | `10485760` | 10 MB (khớp contract) |
| `APP_NOW` | `2026-10-23T14:00:00+07:00` | Chỉ dùng cho nhắc lịch (§1.5) |
| `PAYMENT_TTL_MINUTES` | `15` | B5 |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET` | *(trống)* | Lấy từ `marking.env` khi chấm |
| `VNP_URL` | `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html` | |
| `VNP_RETURN_URL` | `http://localhost:4173/thanh-toan/ket-qua` | Đúng ví dụ rubric |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | | Máy chấm trỏ tới Mailpit |
| `STUDIO_NAME`, `STUDIO_ADDRESS` | `GradStudio`, `…` | Dòng "địa điểm" trong e-mail |
| `REMINDER_INTERVAL_SECONDS` | `0` | `0` = không tự chạy; chỉ dùng `npm run reminders` |

### 1.4. Quy ước dữ liệu

* **Định danh có thể đoán trước** (để ví dụ trong contract chạy tĩnh trên seed mới):
  `GS-<n>` (sequence bắt đầu **1024** ⇒ booking đầu tiên tạo trong DB mới là `GS-1024`), `conv-<n>` (bắt đầu 100; hội thoại seed có id riêng), `proposal-<hậu tố hội thoại>` cho đề xuất đầu, rồi `-2`, `-3`… (vd. `proposal-linh`, `proposal-linh-2`), `msg-<n>` (sequence bắt đầu **2**; tin seed dùng id riêng), `photo-<n>` (bắt đầu 2), `job-<số booking>-makeup|photo|edit`, `pay` + 12 ký tự hex (thanh toán), `u-admin-<n>` (bắt đầu 2).
* **Tiền:** số nguyên VND. `deposit = Math.round(total * 0.3)`, `remaining = total − deposit`. Chỉ `http/money.js` tính. GS-1024: 1.800.000 / 540.000 / 1.260.000.
* **Giờ:** `date` (`YYYY-MM-DD`) + khoảng `HH:MM–HH:MM` (dấu gạch **en dash** `–`). Lưu DB bằng **phút từ 00:00** (`smallint`). Khoảng **nửa mở** `[bắt đầu, kết thúc)` [B4.4]. Múi giờ studio cố định `+07:00`.
* **Hai đồng hồ — đừng nhầm:**
  * `appNow()` = `APP_NOW` nếu có (không có offset thì hiểu là `+07:00`), ngược lại giờ thật. **Chỉ dùng cho nhắc lịch đến hạn** (R9).
  * `realNow()` = giờ thật. Dùng cho **hạn thanh toán** (khớp đồng hồ cổng) và `created_at`.
* **Một thông điệp lỗi chung** (giữ nguyên `docs/api/README.md`): `{ "error": { "code", "message", "fields"? } }`. Mã `code`: `VALIDATION_ERROR` 400 · `INVALID_SIGNATURE` 400 · `UNAUTHORIZED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 · `CONFLICT` 409 · `PAYLOAD_TOO_LARGE` 413 · `INTERNAL_ERROR` 500. **Không bao giờ** trả stack.
* **Thứ tự kiểm tra trong mọi endpoint (cố định để test thống nhất):**
  `401` (token) → `403` (sai vai trò) → `400` (định dạng id/đường dẫn) → `404` (không có tài nguyên) → `403` (không phải của mình) → `400` (body/query) → `409` (sai trạng thái/trùng lịch).
* **Body chặt:** mọi schema zod dùng `.strict()`. Trường lạ → `400` kèm tên trường. Riêng PATCH booking xem §2.4. Mọi trường tiền (`price`, `total`, `deposit`, `remaining`, `amount`) trong body → `400` "Giá do máy chủ tính" (R3).

### 1.5. Thời gian trong ví dụ brief (APP_NOW)

Ngày 24/10/2026 đã ở quá khứ khi chấm; **không** có quy tắc nào so với "hôm nay" ngoài nhắc lịch [B4.4]: hệ thống **không** từ chối lịch quá khứ, không có thời gian đặt trước tối thiểu. Nhắc lịch của GS-1024: `13:00 24/10 − 24h = 13:00 23/10` (`+07:00`); với `APP_NOW=2026-10-23T14:00:00+07:00` nhắc này **đã đến hạn** ⇒ `npm run reminders` gửi ngay.

---

## 2. Quyết định nghiệp vụ

### 2.1. Các bảng trạng thái (đóng, không thêm)

| Đối tượng | Giá trị |
|---|---|
| Hội thoại | `Chưa trả lời` → `Đang tư vấn` → `Đã chốt lịch` → `Hoàn thành` |
| Đề xuất | `pending`, `agreed`, `declined`, `superseded` |
| Booking `status` | `Chờ cọc 30%`, `Đã đặt lịch`, `Hoàn thành`, `Đã hủy` |
| Booking `paymentStatus` | `Chờ cọc`, `Đã nhận cọc, chờ đổi giờ`, `Đã cọc 30%`, `Đã thanh toán đủ` |
| Khoản thanh toán | `Chờ thanh toán`, `Đã thanh toán`, `Thất bại` (+ cờ `receivedLate`) |
| Việc | `Chưa bắt đầu`, `Đang làm`, `Hoàn thành` |
| Nhắc lịch `emailStatus` | `Chờ gửi`, `Đã gửi`, `Gửi lỗi` |

**Chuyển trạng thái booking (R6) — chỉ các cạnh sau, còn lại `409`:**

```text
(tạo)  ──Admin tạo, đề xuất đã agreed──▶  Chờ cọc 30%
Chờ cọc 30% ──cọc thành công + kiểm lại còn trống──▶ Đã đặt lịch
Chờ cọc 30% ──Admin đổi giờ khi đã nhận cọc & giờ mới trống──▶ Đã đặt lịch   [B4.1]
Chờ cọc 30% | Đã đặt lịch ──Admin hủy (không có khoản đang chờ còn hạn)──▶ Đã hủy
Đã đặt lịch ──Nhận ảnh (đã trả đủ + có link)──▶ Hoàn thành
```

Không có endpoint/nút nào đặt `status` hoặc `paymentStatus` trực tiếp (xem §2.4: `PATCH` có `status` → `409`).

### 2.2. Hội thoại, đề xuất, định tuyến tin nhắn

**Trạng thái hội thoại — tự động, Admin không đặt tay [B1.4]:**

| Sự kiện | Kết quả |
|---|---|
| Khách gửi tin/yêu cầu đầu tiên (hội thoại mới) | `Chưa trả lời` |
| Admin gửi tin **hoặc** gửi đề xuất lần đầu | `Đang tư vấn` |
| Khách **từ chối** đề xuất | giữ `Đang tư vấn`; Admin đề xuất lại **không giới hạn** [B2.3] |
| Khách **đồng ý** đề xuất mới nhất | `Đã chốt lịch` |
| Admin tạo booking | giữ `Đã chốt lịch` |
| Admin **hủy** booking | giữ `Đã chốt lịch`, không thêm trạng thái; 1 hội thoại ↔ 1 booking [B2.2] |
| Booking → `Hoàn thành` (sau Nhận ảnh) | hội thoại → `Hoàn thành` |

**Đề xuất mới thay đề xuất cũ [B3.3, B4.5, B9.3]:**
* Admin gửi đề xuất khi còn đề xuất `pending` → cũ thành `superseded` (khách không còn đồng ý/từ chối được; UI hiện chữ "đã được thay bằng đề xuất mới"). Mọi lúc chỉ có **một** đề xuất hiệu lực.
* Admin gửi đề xuất khi khách **đã đồng ý nhưng chưa có booking**: đề xuất `agreed` → `superseded`, hội thoại **quay về `Đang tư vấn`**, nút Tạo booking khóa.
* Khi **đã có booking** thì không gửi đề xuất mới nữa (`409`).
* Khách gửi **yêu cầu đặt lịch mới** vào hội thoại chưa có booking mà khác **ngày, giờ, hoặc gói** (hoặc thêm Makeup mà trước đó chưa có makeup [B9.3]) → đề xuất hiện hành (kể cả `agreed`) thành `superseded`, hội thoại về `Đang tư vấn`, và `canCreateBooking=false` với lý do **"Khách đã gửi yêu cầu đổi giờ"**. Chỉ thêm *Thuê trang phục* thì **giữ nguyên** giờ đã đồng ý (không kiểm trùng theo trang phục).
* Tin chat thường kiểu "cho em đổi sang 16h": hệ thống **không** tự hiểu; Admin đọc và gửi đề xuất mới (quy trình studio).

**Điều kiện tạo booking (R2):** hội thoại có đề xuất `agreed` hiện hành, chưa có booking. Hội thoại trả thêm `canCreateBooking: boolean` và `createBookingBlockedReason: string` để UI Admin khóa nút có lý do.

**Định tuyến tin của khách** [B2.5, B3.2, B4.6] — dùng chung cho chat và yêu cầu đặt lịch. Contract thêm bí danh **`:id = current`** (khách "gửi từ trang dịch vụ, không chọn hội thoại"); `:id` thật thì ghim đúng hội thoại đó.

```text
Gửi tới :id cụ thể (của chính khách; không phải của khách khác → 403):
  chat  → vào hội thoại đó (kể cả đã có booking, vd. hỏi về booking)
          nếu hội thoại đã Hoàn thành → mở hội thoại MỚI
  yêu cầu đặt lịch → nếu hội thoại đã có booking hoặc đã Hoàn thành → mở hội thoại MỚI
                     (response trả conversationId mới); ngược lại vào hội thoại đó
Gửi tới "current":
  X = hội thoại của khách chưa có booking và chưa Hoàn thành (tối đa 1; nếu dữ liệu có >1 lấy cái có tin nhắn mới nhất)
  có X → nối vào X (cả chat lẫn yêu cầu)
  không có X:  yêu cầu → mở hội thoại mới
               chat    → nối vào hội thoại chưa Hoàn thành có tin MỚI NHẤT; nếu không có → mở hội thoại mới
```

Yêu cầu đặt lịch vẫn trả `409` kèm lý do khi giờ khách xin trùng người (ví dụ Mai bận 08:00–12:00, ví dụ cũ của contract); **giờ khách xin không bị chặn bởi giờ mở cửa** [B4.4] (chỉ là mong muốn). Yêu cầu bị `409` thì **không lưu**. Yêu cầu hợp lệ lưu `request` (shootType, preferredDate, preferredTime, extras, packageId, headcount) trên hội thoại và thêm một tin `sender:"customer"` tóm tắt để Admin thấy trong chat.

### 2.3. Lịch, trùng lịch, giờ mở cửa (R1, R7)

**Ai chặn lịch:** booking `Đã đặt lịch` hoặc `Hoàn thành` chặn người và phòng; `Chờ cọc 30%` và `Đã hủy` **không** chặn [brief §3, B1.3]. Có thêm bảng `staff_unavailability` (seed: Mai bận 24/10/2026 08:00–12:00).

**Người và phòng:**
* Makeup: khoảng `makeup` của **thợ makeup**. Chụp: khoảng `shoot` của **thợ chụp** **và** của **phòng**. Phòng chỉ bị chặn trong khoảng *chụp*. Việc **chỉnh ảnh** không có khung giờ nên **không** vào kiểm trùng; người chỉnh ảnh có thể là thợ chụp [B4.11].
* Trang phục **không** kiểm trùng [B1.10, B6.2]; Thuê trang phục chỉ ghi vào booking.
* Booking không makeup: không phân công, không kiểm trùng thợ makeup, không tạo việc makeup [B6.2, B7.1].
* Kề nhau hợp lệ: lịch kết thúc 14:00 thì lịch khác bắt đầu 14:00 được, **không có khoảng đệm** [B4.4].
* Tên người trong request là **tên hiển thị** (`Mai`, `Tuấn`); server ánh xạ sang user. Phòng seed: `Phòng A`, `Phòng B`, `Phòng C`.

**Giờ mở cửa [B4.4]:** do Superadmin cấu hình, **khác nhau ngày thường (T2–T6) và cuối tuần (T7, CN)**. Khi Admin đề xuất giờ, tạo booking hoặc đổi giờ, nếu lịch nằm ngoài giờ mở cửa → `409` với lý do bằng chữ (vd. *"Thứ Bảy studio mở 07:30–20:00"*). Giờ bắt đầu ≥ giờ mở, giờ kết thúc ≤ giờ đóng. Superadmin đổi giờ thì booking cũ **giữ nguyên**; lần kiểm lại khi cọc chỉ xét người + phòng; chỉ khi Admin đổi giờ booking đó thì mới áp giờ mở cửa hiện hành.

**`POST /api/clash-check`** (giữ hình dạng contract): `200 {hasClash, reason, suggestions[]}`; ngoài giờ mở cửa cũng là `hasClash:true` với `reason` như trên. `reason` **gọi tên người/phòng và khoảng bận**: *"Mai bận 08:00–12:00 nên không thể nhận make-up lúc 09:00."*

**Gợi ý giờ trống [NHÓM]:** giữ đúng nhân sự và phòng người gọi truyền vào. Gọi `blockEnd` là giờ kết thúc muộn nhất của các khoảng chặn chồng lên khung xin; ứng viên đầu tiên là `blockEnd + SUGGEST_GAP (60 phút)` làm tròn lên giờ chẵn, rồi +60 phút mỗi lần, đến khi vượt giờ đóng cửa; trả tối đa **3** phương án **trống hoàn toàn** (makeup 1 giờ liền sau đó là buổi chụp dài đúng `shootHours` của gói, mặc định 2 giờ). Với Mai bận đến 12:00 ⇒ gợi ý đầu = **makeup 13:00–14:00 (Mai), chụp 14:00–16:00 (Tuấn, Phòng B)**, đúng ví dụ brief. Không còn phương án → `suggestions: []`.

**Đổi giờ (R7) [B1.5, B4.7, B4.1]:**
* Admin đổi giờ (`date`/`makeup`/`shoot`/`room`) khi booking `Chờ cọc 30%` hoặc `Đã đặt lịch` **và việc chụp ảnh chưa `Đang làm`**. Việc chụp `Đang làm`/`Hoàn thành`, booking `Hoàn thành`/`Đã hủy` → `409`. Khách trả đủ nhưng chưa nhận ảnh cũng bị khóa vì việc chụp đã xong.
* Khách **không** phải đồng ý lại trong chat (quy trình studio, hệ thống không chặn) [B1.5].
* Kiểm lại R1 + giờ mở cửa tại giờ mới; trùng → `409` kèm lý do. Việc liên quan đi theo giờ mới; nhắc lịch tính lại (§2.8).
* Gói và giá **khóa từ lúc tạo** (R3). Đổi gói = hủy rồi tạo booking mới, hệ thống không bù trừ chênh lệch. Đổi nhân viên/phòng/extras là **tùy chọn, không chấm** — **[NHÓM] không làm** ngoài `room`; nếu làm thì phải kiểm trùng.
* **Booking `Chờ cọc 30%` đã nhận cọc nhưng lịch bị chiếm** (`paymentStatus="Đã nhận cọc, chờ đổi giờ"`): Admin đổi sang giờ khác (cùng gói); nếu giờ mới trống → chuyển `Đã đặt lịch` **bằng khoản cọc đã nhận**, gán việc, đặt nhắc như khi cọc thành công; nếu trùng → `409`, booking giữ nguyên. Không có nút nào khác đặt `Đã đặt lịch`.
* Giá trị gửi lên **bằng giá trị hiện tại** coi là *không đổi* (không kiểm trùng, không dính khóa).

### 2.4. Booking: tạo, xem, sửa, hủy

**Tạo (`POST /api/bookings`, chỉ Admin):**
* Bắt buộc: `conversationId`, `customerId`, `packageId`, `agreedMakeup` (bỏ qua/`null` nếu booking không makeup), `agreedShoot`, `room`. Tùy chọn: `headcount` (**bắt buộc** nếu gói tính theo người), `makeupArtist`, `photographer`, `editor` (mặc định lấy từ đề xuất đã đồng ý; `editor` mặc định = `photographer`) [B4.11].
* `409` nếu: đề xuất chưa `agreed` (R2); lịch gửi lên khác đề xuất đã đồng ý; đã có booking còn hiệu lực cho hội thoại này; trùng người/phòng; ngoài giờ mở cửa. `400` nếu độ dài buổi chụp ≠ `shootHours` của gói, `customerId` không khớp chủ hội thoại, hoặc thiếu `headcount`.
* Booking có makeup khi **gói gồm makeup hoặc khách đã chọn extra Makeup** [B6.2]. Booking tạo xong ở `Chờ cọc 30%`, **chưa giữ chỗ**, chưa có việc, chưa có nhắc lịch.
* Giá do server tính từ gói [R3, B1.6]: `fixed` → `total = price`; `per_person` → `total = price × headcount`. Admin **không** sửa/giảm giá.

**Xem:** `GET /api/bookings` (khách: **chỉ booking của mình**; Admin: tất cả) có lọc `?status=` (một trong 4 trạng thái, sai → `400`) và `?sort=date|-date` (danh sách trắng). `GET /api/bookings/:id` như contract. Mọi truy vấn dùng tham số hóa (S1).

**Hình dạng booking** (thêm vào contract, **additive** — client cũ vẫn đọc được):

| Trường | Ghi chú |
|---|---|
| `status`, `paymentStatus`, `total`, `deposit`, `remaining` | `remaining` = số còn **phải trả** (trước cọc 1.260.000; sau trả đủ 0) |
| `cancelled` | suy ra từ `status==="Đã hủy"` |
| `headcount`, `unitPrice` | `null` nếu gói cố định |
| `assignments` | `{makeupArtist, photographer, editor}` |
| `previewPhotos`, `selectedPhotoIds`, `maxEditedPhotos`, `finalFileLink` | như contract; `url` ảnh upload là `/api/bookings/:id/photos/:photoId/file` |
| `reminders` | mảng `{id,title,scheduledAt,channel,recipient,emailStatus}`; booking `Đã hủy` → `[]` |
| `payments` | `[{id,kind,amount,status,expiresAt}]` — để Admin "theo dõi thanh toán" |
| `pendingPayment` | **chỉ chủ booking**: `{paymentId,kind,amount,expiresAt,gatewayUrl}` hoặc `null` — để UI "tiếp tục giao dịch đang chờ" [B8.1] |
| `depositReceived`, `slotNotice` | cọc đã nhận nhưng lịch bị chiếm: UI hiện *"Đã nhận cọc 540.000đ nhưng lịch vừa bị trùng, studio sẽ liên hệ đổi giờ"* và **ẩn nút cọc** [B8.2] |
| `lateReceived` | **chỉ Admin**: `[{paymentId,kind,amount,receivedAt}]` + dòng *"Đã nhận sau hạn: 540.000đ — hoàn tiền ngoài hệ thống"*; **không** cộng vào cọc/70% [B8.3] |

**Sửa/hủy (`PATCH /api/bookings/:id`, chỉ Admin):** trường cho phép `date`, `makeup`, `shoot`, `room`, `finalFileLink`, `cancel` (xem contract hiện có cho giới hạn). Thêm:
* Có `status` hoặc `paymentStatus` trong body → **`409`** *"Không được đặt trạng thái trực tiếp"* và không lưu (R6). Trường lạ khác → `400`.
* **Hủy [B1.3, B4.2]:** chỉ Admin; chỉ khi `Chờ cọc 30%` hoặc `Đã đặt lịch`; `Hoàn thành` → `409`. Khách **không** tự hủy (khách nhắn Admin). Khi có một khoản `Chờ thanh toán` **còn hạn** → `409` nói rõ *"Khách đang thanh toán đến HH:MM"*. Hủy xong: nhả người + phòng, nhắc chưa gửi bị hủy, **không** gửi nhắc nào nữa (R9), việc vẫn hiện nhưng khóa. **Không** có trạng thái hoàn tiền: booking vẫn hiện khoản đã thu; studio hoàn tiền ngoài hệ thống.
* **Đổi lịch khi khách đang thanh toán** → `409` giống hủy [B4.3]. Hết hạn/đã có kết quả thì đổi bình thường.
* **`finalFileLink` [B4.11]:** chỉ khi đã trả đủ **và** việc chỉnh ảnh `Hoàn thành`; sai → `409`. Gắn link làm việc chỉnh ảnh **khóa**.

### 2.5. Gói dịch vụ và giá [B2.4, B3.1]

Brief chỉ cố định GS-1024; các gói còn lại **[NHÓM]** (tên, thời lượng, số ảnh chỉnh, giá; mỗi dịch vụ ≥ 1 gói; "từ …đ" = giá thấp nhất của dịch vụ). Catalogue seed:

| `id` | Dịch vụ | Tên | Giờ chụp | Ảnh chỉnh | Giá | `pricing` | Gồm makeup |
|---|---|---|---:|---:|---:|---|---|
| `pkg-premium` | Tốt nghiệp | Gói Tốt nghiệp Premium | 2 | 30 | 1.800.000 | `fixed` | có |
| `pkg-graduation-group` | Tốt nghiệp | Gói Tốt nghiệp Nhóm | 3 | 45 | 2.600.000 | `fixed` | không |
| `pkg-yearbook-class` | Kỷ yếu lớp | Gói Kỷ yếu lớp | 3 | 40 | 350.000 **/người** | `per_person` | không |
| `pkg-yearbook-plus` | Kỷ yếu lớp | Gói Kỷ yếu lớp Plus | 4 | 60 | 450.000 **/người** | `per_person` | không |
| `pkg-portrait-basic` | Chân dung/CV | Gói Chân dung Cơ bản | 1 | 8 | 690.000 | `fixed` | không |
| `pkg-portrait-cv` | Chân dung/CV | Gói CV Chuyên nghiệp | 1.5 | 12 | 990.000 | `fixed` | không |

* Gói thêm trường `serviceId`, `pricing`, `minHeadcount`/`maxHeadcount` (chỉ `per_person`: **1–60** **[NHÓM]**), `includesMakeup`. `price` giữ tên cũ (với `per_person` là đơn giá/người).
* **Số người [B3.1]:** người nhập: khách khi gửi yêu cầu (gợi ý), hoặc Admin hỏi trong chat rồi nhập khi tạo booking — **booking luôn có `headcount` trước khi tạo**. Server kiểm số nguyên trong `[min,max]`. **[NHÓM] không làm** sửa số người sau khi tạo booking (tùy chọn, không chấm; ghi vào Not done).
* Số ảnh khách được chọn = `editedPhotos` của gói (R5). Kỷ yếu lớp: `maxEditedPhotos` = số ảnh của gói, **không** nhân số người.
* **Extras** [B1.6, B6.2]: `Makeup` và `Thuê trang phục`, `price: 0`; gói nào cũng chọn được; chỉ ghi vào booking. Extra cần thêm người/giờ (Makeup) thì xử lý như đổi giờ (Admin đề xuất mới có giờ makeup, khách đồng ý lại).

### 2.6. Thanh toán qua VNPay sandbox (R3, R4, R8)

**Một khoản thanh toán = một dòng `payments`:** `id`, `booking_id`, `kind` (`deposit`|`remaining`), `amount` (**server tính**, R3), `status`, `expires_at = created_at + PAYMENT_TTL_MINUTES`, `received_late`, `gateway_ref`, `raw_result`. Mã giao dịch gửi cổng `vnp_TxnRef = payments.id`; `vnp_ExpireDate = expires_at` (**cùng một thời điểm** — B4.2, B5). `vnp_Amount = amount × 100`. `vnp_OrderInfo` ghi mã booking + loại.

**Bắt đầu thanh toán** — `POST /api/bookings/:id/deposit/payment` và `POST /api/bookings/:id/payments/remaining`, chỉ **chủ booking**. Body `{}` (cọc) / `{selectedPhotoIds?}` (70%); `scenario`/`amount` là trường lạ → `400`. Trả `200 {paymentId, gatewayUrl, expiresAt, amount}`; `gatewayUrl` là URL VNPay đã ký. **Không** đổi trạng thái booking. Điều kiện:

| | Cọc | 70% |
|---|---|---|
| Booking | `Chờ cọc 30%`, chưa hủy | `Đã đặt lịch`, đã cọc, chưa hủy |
| Chưa trả khoản cùng loại | `409` nếu cọc đã nhận (kể cả "chờ đổi giờ") | `409` nếu đã trả đủ |
| Không có khoản **cùng booking + cùng loại** đang `Chờ thanh toán` còn hạn | `409` + giờ hết hạn, **kể cả khi khách chọn cổng khác** [B8.1] | như cọc |
| Khác | | việc **chụp ảnh `Hoàn thành`** *và* đã lưu danh sách ảnh hợp lệ (1…`maxEditedPhotos`) — nếu chưa: `409` [B2.1, B4.9, R6] |

Trước mọi kiểm tra, các khoản `Chờ thanh toán` đã quá `expires_at` được **chuyển `Thất bại` lười (lazy)** — không cần cron. Đóng tab/mất mạng **không** tự tính là thất bại; chỉ kết quả đã xác minh từ cổng hoặc quá hạn mới đổi [B8.1].

**Xác nhận — `POST /api/bookings/:id/payments/confirm`** (chủ booking). Body: `{ "params": { "vnp_…": "…" } }` — nguyên các tham số VNPay trả qua URL. Server **không tin** bất kỳ cờ `status=success` nào; thứ tự xử lý:

1. Thiếu/sai chữ ký (`vnp_SecureHash`, HMAC-SHA512 với `VNP_HASH_SECRET`, so bằng `crypto.timingSafeEqual`), sai `vnp_TmnCode`, hoặc `vnp_Amount ≠ amount×100` của khoản tìm theo `vnp_TxnRef` → `400 INVALID_SIGNATURE`, **không đổi gì**.
2. Khoản không thuộc booking `:id`/không tìm thấy → `404`; booking không phải của người gọi → `403`.
3. Khoản đã `Đã thanh toán`/`Thất bại` → **`200` `alreadyProcessed:true`**, không đổi gì (gửi hai lần chỉ áp dụng một lần; không 500).
4. **Giờ nhận kết quả của hệ thống** (`realNow()`), không phải giờ cổng ghi [B9.2]. Nếu `now > expires_at` → khoản là `Thất bại`; nếu cổng báo thành công thì ghi `received_late=true` (+ số tiền, "nhận sau hạn" hiện cho Admin); booking **không đổi**; trả `409` *"Giao dịch đã hết hạn…"*. Trường hợp cổng báo thành công sau khi booking đã hủy cũng rơi vào đây (B4.2 do không thể hủy khi còn hạn).
5. Trong hạn, cổng báo **thất bại/hủy** (`vnp_ResponseCode≠00`) → khoản `Thất bại`, booking **không đổi**, `200 {result:"failure"}`. Khách tạo khoản mới được (không giới hạn lần thử) [B1.7].
6. Trong hạn, cổng báo **thành công**:
   * `kind=deposit`: trong một transaction + `pg_advisory_xact_lock(42)` — khoản → `Đã thanh toán`; **kiểm lại người + phòng** (R4, `scheduling.checkSlot`). **Còn trống** → `status=Đã đặt lịch`, `paymentStatus=Đã cọc 30%`, tạo việc (§2.7), tạo nhắc (§2.8), trả `200`. **Đã bị chiếm** → khoản vẫn `Đã thanh toán` (tiền đã nhận), booking **giữ `Chờ cọc 30%`**, `paymentStatus="Đã nhận cọc, chờ đổi giờ"`, trả `409` kèm lý do (R4, B1.8); hệ thống **không tự hoàn tiền**.
   * `kind=remaining`: khoản → `Đã thanh toán`, `paymentStatus=Đã thanh toán đủ`, `remaining=0`; **danh sách ảnh khóa ở bản lưu gần nhất tại thời điểm này** [B4.10]; việc Trang điểm/Chụp ảnh khóa ở `Hoàn thành`.

**Trang kết quả (client):** `VNP_RETURN_URL = http://localhost:4173/thanh-toan/ket-qua`. Trang này lấy toàn bộ query `vnp_*`, rút mã booking từ `vnp_OrderInfo`, gọi `confirm`, rồi chuyển về `/bookings/:id`. Không còn `TestPaymentPage` (cổng giả) trong build chính thức.

**Ví dụ trong `docs/api/` cho bước chỉ cổng mới tạo được:** chỉ minh họa **các lần từ chối** (thiếu chữ ký, sai số tiền, hai lần liên tiếp...) và ghi một dòng "bước kết quả ký chỉ cổng tạo được" dưới `## Changes`.

### 2.7. Việc của nhân viên (G8) và khóa

Khi cọc thành công, tạo **tối đa 3 việc**, đều `Chưa bắt đầu`: `job-<n>-makeup` (nếu có makeup), `job-<n>-photo`, `job-<n>-edit` (gán theo `assignments`). Việc chỉnh ảnh không có khung giờ (`time:""`).

`PATCH /api/staff/jobs/:id` — chỉ người được gán (khác → `403` *"Nhân viên không được phân công công việc này."*). `status` ∈ 3 giá trị, chuyển **thứ tự bất kỳ** (kể cả `Chưa bắt đầu → Hoàn thành`) [B4.8]. **Khóa → `409` kèm lý do:**

| Việc | Khóa khi |
|---|---|
| Booking `Đã hủy` hoặc `Hoàn thành` | mọi việc (vẫn hiện, ghi *"Booking đã hủy"*) |
| Trang điểm, Chụp ảnh | khách đã trả 70% (`Đã thanh toán`) |
| Trang điểm, Chụp ảnh — chuyển **ra khỏi** `Hoàn thành` | đang có khoản 70% `Chờ thanh toán` còn hạn: *"khách đang thanh toán đến HH:MM"* [B9.1] |
| Chỉnh ảnh | **rời `Chưa bắt đầu`** khi chưa có khoản 70% `Đã thanh toán` [B9.1]; khóa hẳn khi Admin đã gắn `finalFileLink` |

Chuyển ngược việc **chụp ảnh** khi khách chưa trả 70% → nút trả 70% khóa lại (trả `409` ở bước bắt đầu thanh toán). `GET /api/staff/jobs`: chỉ việc của chính người gọi; thêm `bookingStatus`, `locked`, `lockReason`.

### 2.8. Nhắc lịch (R4, R9)

* Tạo khi **cọc thành công**: một nhắc, `scheduledAt = mốc sớm nhất − reminderHoursBefore` (mốc sớm nhất = giờ makeup nếu có, ngược lại giờ chụp) [B6.1, B7.1]; mặc định 24h. `emailStatus="Chờ gửi"`; kênh `Email`; `recipient` = e-mail khách.
* **Đến hạn** khi `scheduledAt ≤ appNow()` (kể cả đã qua). Không có chuyện bỏ qua "vì quá muộn": xác nhận lúc chỉ còn 5 giờ thì nhắc gửi ở lần chạy kế tiếp; nhắc vẫn hiện trong tài khoản ngay [B4.12].
* **Đổi lịch:** nhắc **chưa gửi** bị thay (không gửi nữa); nhắc **đã gửi** giữ nguyên và khách nhận **thêm** một e-mail theo giờ mới. **Hủy:** nhắc chưa gửi bị hủy; booking `Đã hủy` không còn nhắc nào (`reminders: []`).
* **Đổi cấu hình** `reminderHoursBefore`: chỉ áp cho nhắc tạo **sau** đó (booking xác nhận sau, hoặc nhắc tính lại vì đổi lịch). Nhắc đã tạo giữ nguyên [B4.13].
* **Cách gửi:** `npm run reminders` (một lượt rồi thoát) — `reminders/cli.js` gọi `reminders/service.runDueReminders()`. Chọn dòng bằng `UPDATE … WHERE emailStatus='Chờ gửi' AND scheduledAt<=now … FOR UPDATE SKIP LOCKED` rồi gửi; chạy lại **không gửi thêm** (R9). Gửi lỗi → `Gửi lỗi`, nhắc **vẫn hiện** trong tài khoản; tự thử lại/nút gửi lại là **không làm** [B4.13]. Tùy chọn: `REMINDER_INTERVAL_SECONDS>0` bật `setInterval` trong server (gửi trong 2 phút).
* **Nội dung** (e-mail và hiển thị trong tài khoản dùng chung) [B6.1]: *"Nhắc lịch GS-1024 ngày 24/10/2026: makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn tại Phòng B (GradStudio)."* **Bắt buộc** có mã booking, ngày, mốc sớm nhất + giờ của mốc đó, địa điểm; tên nhân viên là phần thêm. Booking không makeup: câu chỉ có giờ chụp.

### 2.9. Ảnh: preview, chọn ảnh, nhận ảnh (R5, R6, S5)

* **Upload preview** (`POST /api/bookings/:id/photos/preview`, multipart `title`, `file`): chỉ **nhân viên được gán** vào booking đó (có việc trên booking) — staff khác → `403`; booking phải `Đã đặt lịch` & chưa hủy (khác → `409`). JPEG hoặc PNG, ≤ 10 MB (`MAX_UPLOAD_BYTES`). Ảnh được thêm vào `previewPhotos` ngay.
* **S5 — chi tiết:** (1) `multer` có `limits.fileSize`; quá giới hạn → `413 PAYLOAD_TOO_LARGE` + error shape, **không lưu**; (2) đọc **byte đầu** (`FF D8 FF` = JPEG; `89 50 4E 47 0D 0A 1A 0A` = PNG), bỏ qua tên và `Content-Type` khai báo — HTML đặt tên `photo.jpg` → `400` và **không lưu**; (3) tên lưu do server tự đặt: `crypto.randomUUID() + ".jpg|.png"` (theo loại **đã dò**), trong `UPLOAD_DIR` — `../../index.js` không bao giờ thành đường dẫn; (4) phục vụ qua `GET /api/bookings/:id/photos/:photoId/file` với `Content-Type: image/jpeg|image/png`, `X-Content-Type-Options: nosniff`, **không** bao giờ `text/html`.
* **Ai mở được file (S4) [NHÓM]:** chủ booking, mọi Admin, nhân viên được gán — **cần `Authorization: Bearer`**; không token → `401`; `customer2` → `403`. Vì `<img src>` không gửi header, client dùng component dùng chung `AuthImage` (tải bằng `fetch` + token rồi tạo `blob:` URL). Ảnh mẫu seed (`/assets/images/...`) vẫn là tài sản tĩnh công khai của client.
* **Lưu danh sách chọn:** endpoint mới **`PUT /api/bookings/:id/selection`** `{selectedPhotoIds:[…]}` (chủ booking). `400` nếu rỗng, trùng, quá `maxEditedPhotos`, hoặc có id không thuộc `previewPhotos` **của booking đó** (R5). `409` nếu đã trả 70% (danh sách khóa), booking hủy/hoàn thành, hoặc chưa `Đã đặt lịch`. Cho phép lưu **nhiều lần** đến khi trả xong 70% (kể cả khi đang có khoản 70% chờ). `POST …/payments/remaining` vẫn nhận `selectedPhotoIds` tùy chọn (nếu có thì lưu rồi mới tạo giao dịch) để client cũ chạy được.
* **`POST /api/bookings/:id/receive`** (chủ booking): `409` nếu chưa trả đủ **hoặc** chưa có `finalFileLink` (hoặc booking không ở `Đã đặt lịch`); thành công → booking `Hoàn thành` + hội thoại `Hoàn thành`; trả booking.

### 2.10. Tài khoản Admin và cài đặt (G11) [B1.1]

* Superadmin: **bắt buộc** xem danh sách + tạo Admin. **Không** sửa thông tin, **không** xóa. Khóa/mở khóa: tùy chọn (**[NHÓM] không làm**).
* Settings: `{openingTime, closingTime, weekendOpeningTime, weekendClosingTime, reminderHoursBefore}`; `weekend*` tùy chọn khi `PUT` (thiếu = giữ nguyên) nên ví dụ cũ vẫn chạy. Seed: ngày thường `08:00–20:00`, cuối tuần `07:30–20:00`, nhắc `24`. Bỏ ví dụ `409` "xung đột lịch hiện có" (booking cũ giữ nguyên).
* Role **chỉ lấy từ token**; endpoint tạo Admin luôn gán `role='admin'`, bỏ qua mọi `role` gửi lên (trường lạ → `400`).

---

## 3. Auth và bảo mật (S1–S5)

| Mục | Quyết định | Người |
|---|---|---|
| Đăng nhập | `POST /api/auth/login` `{email,password}` (cả hai **phải là string** — object `{"$ne":null}` → `400`). Sai mật khẩu và e-mail lạ **cùng một câu trả lời** `401` (và so bcrypt với hash giả khi e-mail lạ để thời gian giống nhau) | Tuấn |
| JWT | HS256, `JWT_SECRET`, payload `{sub, role, name, jti}`, `exp` ≤ 24h (`JWT_EXPIRES_IN=8h`). Verify cố định thuật toán. `401` cho: không token, token ký khác secret, `alg:none`, hết hạn, payload bị sửa | Tuấn |
| Đăng xuất | Ghi `jti` vào `revoked_tokens`; mọi request sau đó với token đó → `401` (đúng contract PA#3) | Tuấn |
| Mật khẩu | `bcryptjs`; bảng `users` **không** có cột mật khẩu dạng chữ | Tuấn |
| Vai trò | `requireRole(...roles)` đọc `req.user.role` từ token | Tuấn |
| Lưu token ở client | `sessionStorage` (hiện có ở `AuthContext`), vì: mất khi đóng tab, không tự gửi kèm request (không CSRF); đánh đổi: JS đọc được nếu có XSS — React escape mặc định, không `dangerouslySetInnerHTML` | Tuấn (ghi BACKEND.md §7) |
| **S1** | Mọi truy vấn dùng `$1,$2…`. Không template string/`+` chứa dữ liệu request. Tên cột `sort`/`filter` chỉ qua **danh sách trắng**. Bề mặt: `login`, `?status=`, `?sort=`, các `:id` (regex `^[A-Za-z0-9_-]{1,64}$` trước khi vào DB) | Mọi người; Tuấn rà soát chéo bằng `grep` + test payload |
| **S2** | Không `.env` trong git (mọi nhánh, mọi commit); `.env.example` toàn placeholder; không `process.env.X \|\| 'literal'` cho bí mật; không chuỗi kết nối có mật khẩu trong code. `marking.env` **không** vào git | Tuấn; **mọi người** không commit `.env` |
| **S3** | **Không dùng gói `cors`**. Mặc định không gửi header CORS. Nếu `CORS_ORIGIN` có giá trị thì so khớp chính xác và chỉ lúc đó echo; không bao giờ `*` | Tuấn |
| **S4** | Mọi endpoint theo bảng quyền; danh sách lọc **trong SQL** (`WHERE customer_id=$1`); chủ sở hữu kiểm trước khi đổi dữ liệu. Ma trận kiểm (khách ↔ booking/hội thoại/ảnh, staff ↔ việc/preview, Admin ↔ Superadmin) viết thành test | Mỗi người cho endpoint của mình; Tuấn viết test ma trận |
| **S5** | §2.9 | Tuấn |
| Khác | `app.disable('x-powered-by')`; `express.json({limit:'100kb'})`; JSON hỏng → `400`; route lạ → `404` đúng error shape; lỗi không dự kiến → `500` chung chung, không stack | Tuấn |

---

## 4. Thay đổi contract bắt buộc (ghi `## Changes`, commit **trước** code)

Mỗi file `docs/api/*.md` phải chạy được **độc lập trên seed mới** (máy chấm dừng server, seed lại rồi gửi từng file). Nếu cần trạng thái seed không có, file mở đầu bằng các request tạo trạng thái qua API và có **một dòng dưới `## Changes`** nói điều đó. Ví dụ cần tiền cổng thật thì chỉ minh họa các lần từ chối.

| File | Thay đổi | Người sửa |
|---|---|---|
| `README.md` | Bảng endpoint (+ `PUT /bookings/:id/selection`, `GET /bookings/:id/photos/:photoId/file`); mã `413`, `INVALID_SIGNATURE`; thứ tự kiểm tra (§1.4); trạng thái đóng (§2.1); id xác định (§1.4) | Tuấn (gộp cuối) |
| `01-auth.md` | `exp`, `jti`; `400` khi không phải string; giữ ví dụ logout/revoke; thêm `customer2`, `staff3` | Tuấn |
| `02-catalogue.md` | 6 gói với trường mới; 2 extras giá 0 (§2.5) | Tuấn |
| `03-chat.md` | `:id=current`; định tuyến; 4 trạng thái; `canCreateBooking`; `superseded`; id `proposal-linh`, `-2`…; `409` ngoài giờ mở cửa; lọc `?status=`; `request` thêm `packageId`, `headcount` | **Minh** |
| `04-bookings.md` | Chỉ **tạo/xem/danh sách**: trường mới, `409/400` mới, `?status`, `?sort`, hình dạng booking (§2.4) | **Minh** |
| **`07-payments.md` (mới)** | Chuyển vào đây: bắt đầu cọc/70%, `confirm` (bản mới), `selection`, `receive`, nhắc lịch trong booking. Bỏ `scenario` và `TestPaymentPage` | **Phúc** |
| `05-staff.md` | Trạng thái việc 3 giá trị; khóa; việc của booking hủy vẫn hiện; upload: 413, byte đầu, `url` mới, `GET …/file`; seed `GS-1001` làm nền ví dụ | **Phúc** (jobs) + **Tuấn** (upload) — hai đoạn tách biệt, commit riêng |
| `06-admin.md` | `PATCH` đổi: `Đã hủy`, `status`→`409`, khóa theo việc/thanh toán, giá trị không đổi bị bỏ qua, `finalFileLink` cần việc chỉnh ảnh xong; settings `weekend*`; bỏ `409` settings | **Minh** (PATCH) + **Tuấn** (accounts/settings) |

**Seed mà các ví dụ dựa vào** (§7): `GS-1024` **không** có sẵn (tạo qua API từ `conv-linh`); các booking `GS-1001/1002/1003` của `customer2` dùng cho mọi ví dụ cần trạng thái muộn (ảnh, trả 70%, link, nhận ảnh) mà không cần cổng.

---

## 5. Khung chung và "đường nối" giữa các module

### 5.1. Do Tuấn giao trong **buổi đầu** (≤ 4 giờ), commit `chore(server): scaffold`

`package.json` + lock, `config.js`, `clock.js`, `db/{pool,tx}.js`, `schema.sql` (Phụ lục A), `http/*`, `auth/*`, `app.js` với **mọi router đã mount** (module chưa làm export `Router()` rỗng), `server.js`, `test/helpers.js`. Phúc/Minh **không phải chờ** để bắt đầu: bước đầu của họ là sửa contract và viết test đỏ chỉ cần API của `helpers.js` mô tả ở §8.2.

### 5.2. Hợp đồng hàm giữa module (chữ ký cố định)

`db` = `pg.Pool` hoặc `pg.PoolClient` (cùng giao diện `.query`). Mọi hàm ghi nhận `db` đang ở trong transaction do **người gọi** mở bằng `withTx`.

| Hàm | Chủ | Người dùng | Ghi chú |
|---|---|---|---|
| `withTx(fn)`, `lockSchedule(client)` (`pg_advisory_xact_lock(42)`) | Tuấn | Minh, Phúc | Mọi thao tác **đổi lịch/giữ chỗ** (cọc thành công, đổi giờ) phải khóa trước |
| `scheduling.checkSlot(db,{date,makeup,shoot,room,makeupArtist,photographer,excludeBookingId})` → `{ok:true}` \| `{ok:false,field,reason,suggestions}` | **Minh** | Phúc (R4) | Khung scaffold trả `{ok:true}` đến khi Minh hoàn thành R1 (Minh ưu tiên xong sớm, §PhanCong) |
| `scheduling.checkOpeningHours(db,date,ranges)` | Minh | Minh | |
| `bookings.repo.getById(db,id,{forUpdate})`, `bookings.view.toView(db,row,viewer)` | **Minh** | Phúc, Tuấn | `toView` gọi các hàm `list…ForBooking` bên dưới |
| `bookings.repo.setState(db,id,{status,paymentStatus})` | Minh | Phúc | Phúc **không** `UPDATE bookings` trực tiếp |
| `payments.repo.listForBooking(db,id,{viewer})`, `payments.service.assertNoPendingPayment(db,bookingId)` (ném `409` kèm `HH:MM`) | **Phúc** | Minh (hủy/đổi giờ), `view` | |
| `jobs.service.createForBooking(db,booking)`, `jobs.service.syncSchedule(db,booking)`, `jobs.service.lockForBooking(db,id)` | **Phúc** | Minh (đổi giờ/hủy) | Việc không bao giờ bị xóa |
| `reminders.service.createFor(db,booking)`, `rebuildFor(db,booking)`, `cancelFor(db,id)`, `listForBooking(db,id)` | **Phúc** | Minh | |
| `photos.repo.listForBooking(db,id)` | **Tuấn** | `view`, Phúc | |

**Chốt tích hợp booking/payment (10/12/2026):**

* Giữ chữ ký và kiểu trả về `bookings.repo.setState`: booking row hoặc `null`. Khi truyền `paymentStatus === 'Đã thanh toán đủ'`, cùng câu UPDATE phải đặt `remaining_due = 0`; khi không truyền hoặc truyền trạng thái khác thì giữ số tiền hiện tại.
* Khi truyền `status === 'Hoàn thành'` và tìm thấy booking, `setState` tự cập nhật hội thoại liên kết sang `Hoàn thành` bằng cùng `db`. Không cập nhật hội thoại khi hủy. Phúc gọi trong `withTx` sau khi khóa booking và kiểm chủ sở hữu, trạng thái `Đã đặt lịch`, đã trả đủ và có link; không cần thêm hàm conversations hay UPDATE riêng. Lỗi ở bất kỳ bước nào phải rollback cả hai trạng thái.
* `payments.repo.listForBooking(db,id,{viewer})` **giữ trả mảng** `[{id,kind,amount,status,expiresAt}]`; Admin có thêm `receivedLate`, `receivedAt`. `view.toView` gắn mảng vào `payments`, gọi `getPendingForBooking` **chỉ cho chủ booking** để có `pendingPayment` (hoặc `null`), gọi `listLateForBooking` **chỉ cho Admin** để có `lateReceived` (hoặc `[]`); bỏ hai trường riêng tư khỏi response của vai trò khác. Không trả `gatewayUrl` cho Admin/staff/superadmin.
* `depositReceived` suy ra từ ba trạng thái đã nhận tiền (`Đã nhận cọc, chờ đổi giờ`, `Đã cọc 30%`, `Đã thanh toán đủ`), không tính khoản `received_late`. `slotNotice` chỉ có nội dung khi `payment_status === 'Đã nhận cọc, chờ đổi giờ'`: `Đã nhận cọc <deposit định dạng vi-VN>đ nhưng lịch vừa bị trùng, studio sẽ liên hệ đổi giờ.`; ngoài trường hợp đó trả chuỗi rỗng.

**Bảng nào ai được ghi:** `users/admin settings/revoked_tokens/photos` — Tuấn · `conversations/messages/proposals/bookings(tạo, đổi giờ, hủy, link)/staff_unavailability` — Minh · `payments/jobs/reminders/booking_selection` và cột trạng thái thanh toán — Phúc.

---

## 6. Ma trận Rule → file → test (khung cho BACKEND.md §5)

Tên test **bắt đầu bằng mã** (vd. `R3 deposit amount comes from the package`). File test đặt `server/test/<mã>-<tên>.test.js`.

| Mã | Quy tắc | File thực thi | Người | Test tối thiểu |
|---|---|---|---|---|
| R1 | Trùng người + phòng, gợi ý giờ trống | `scheduling/engine.js` | Minh | 09:00 → 409/hasClash gọi tên Mai & 08:00–12:00 + có gợi ý; 13:00–14:00 + 14:00–16:00 trống; `Đã đặt lịch` chặn, `Chờ cọc` không chặn; kề nhau 14:00 hợp lệ |
| R2 | Chỉ tạo booking sau khi khách đồng ý | `bookings/service.js` | Minh | đề xuất `pending` → 409; sau `agree` → 201 gắn hội thoại, `Chờ cọc 30%`; `superseded` → 409 |
| R3 | Server quyết định tiền | `http/money.js`, `bookings/service.js`, `payments/service.js` | Minh (giá) + Phúc (số tiền gửi cổng) | `total/deposit/remaining` = 1.8M/540k/1.26M; body có `price/amount` → 400; `vnp_Amount` = 54000000 |
| R4 | Cọc giữ chỗ, kiểm lại, nhắc lịch | `payments/service.js` | Phúc | cọc OK → `Đã đặt lịch` + việc + nhắc 13:00 hôm trước; lịch đã bị chiếm → giữ `Chờ cọc` + lý do; thất bại không đổi gì |
| R5 | Chọn ảnh | `fulfilment/service.js` | Phúc | chỉ chủ booking; id ngoài preview → 400; 31 ảnh → 400; rỗng → 400 |
| R6 | Đúng thứ tự bước | `fulfilment`, `bookings/service.js` | Phúc (+Minh cho PATCH) | 70% chỉ sau chụp + chọn ảnh; `receive` cần đủ tiền + link; `PATCH {status}` → 409; nhảy trạng thái khác → 409 |
| R7 | Đổi giờ/hủy | `bookings/service.js` | Minh | đổi sang giờ trùng → 409 + lý do; hủy nhả người+phòng (đặt lịch khác vào được); đang có khoản chờ còn hạn → 409 |
| R8 | Cổng thật | `payments/{vnpay,service}.js` | Phúc | chữ ký giả/thiếu/sai số tiền → 400 không đổi gì; gửi hai lần → áp một lần; hủy/thất bại không đổi gì; sau hạn → không đổi booking + ghi nhận sau hạn |
| R9 | E-mail nhắc lịch | `reminders/service.js` | Phúc | e-mail chứa mã, giờ, phòng (dùng SMTP giả bắt thư); chạy lại không gửi thêm; booking hủy không gửi; hiện trong `reminders[]` |
| S1 | Không nối chuỗi SQL | toàn `src/` | Tuấn (kiểm) | payload `' OR '1'='1`, `'; DROP TABLE users; --`, `{"$ne":null}` ở login/`status`/`sort` → không 500, không rò |
| S2 | Không lộ bí mật | `config.js`, git | Tuấn | khởi động không `JWT_SECRET` → dừng; `git log -p --all` không có bí mật |
| S3 | CORS | `app.js` | Tuấn | `Origin: http://attacker.example` → không `*`, không echo |
| S4 | Quyền sở hữu | mỗi module | Mỗi người + Tuấn | xem bảng nhiệm vụ rubric (customer2/staff3/linh/thao/không token) |
| S5 | Upload | `uploads/*` | Tuấn | +1 byte → 413/400; HTML tên .jpg → 400; JPEG tên `../../index.js` → lưu tên server đặt, phục vụ `image/jpeg` |

**Tiêu chí "viết test trước":** với mỗi quy tắc, commit test (đỏ) **trước** commit code; trong **cùng test** phải có request *thành công* (không để test pass chỉ vì endpoint 404). Không `.skip`, `.only`, `todo`. Sau mỗi lần nhờ AI: `git diff -- server/test` và từ chối mọi thay đổi test mình không yêu cầu.

---

## 7. Dữ liệu seed (`npm run seed`, chạy lại luôn ra cùng trạng thái)

`seed.js` xóa sạch rồi nạp (`DROP SCHEMA public CASCADE; CREATE SCHEMA public;` + `schema.sql` + dữ liệu), `RESTART` mọi sequence. Chạy được trên DB rỗng lẫn đã seed.

**Tài khoản demo** (bảng này **phải** nằm trong BACKEND.md mục "Demo accounts" với cột `Name in examples` để `contract-check` đọc):

| Name in examples | Role | Họ tên | E-mail | Mật khẩu |
|---|---|---|---|---|
| `linh` | customer | Nguyễn Thùy Linh | `linh@gradstudio.test` | `linh-demo` |
| `customer2` | customer | Trần Minh Khang | `customer2@gradstudio.test` | `customer2-demo` |
| `thao` | admin | Thảo | `thao@gradstudio.test` | `thao-demo` |
| `mai` | staff (makeup) | Mai | `mai@gradstudio.test` | `mai-demo` |
| `tuan` | staff (chụp + chỉnh) | Tuấn | `tuan@gradstudio.test` | `tuan-demo` |
| `staff3` | staff (chụp + chỉnh, **không** thuộc GS-1024) | Hà | `staff3@gradstudio.test` | `staff3-demo` |
| `superadmin` | superadmin | Superadmin | `superadmin@gradstudio.test` | `superadmin-demo` |

**Dữ liệu:**
* Catalogue §2.5; phòng `Phòng A/B/C`; settings §2.10; `staff_unavailability`: Mai, 2026-10-24, 08:00–12:00.
* **`conv-linh`** — `Đang tư vấn`, tin `msg-1` của Linh *"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?"*, đề xuất **`proposal-linh` `pending`** (makeup 13:00–14:00 Mai, chụp 14:00–16:00 Tuấn, Phòng B, ngày 2026-10-24). **Chưa có booking** — `GS-1024` được tạo qua API (R2).
* **`GS-1001`** (customer2, hội thoại `conv-1001`): 2026-10-23 (T6), makeup 09:00–10:00 Mai, chụp 10:00–12:00 Tuấn Phòng A, `pkg-premium`; `Đã đặt lịch`, `Đã cọc 30%`; việc makeup & chụp `Hoàn thành`, chỉnh ảnh `Chưa bắt đầu`; 3 preview mẫu (`photo-1001-1..3`, ảnh tĩnh); chưa chọn ảnh; nhắc `Chờ gửi` đặt lúc 09:00 22/10 (**đã đến hạn** với `APP_NOW=2026-10-23T14:00`). → dùng cho chọn ảnh, trả 70% (chỉ từ chối), upload, job, R9.
* **`GS-1002`** (customer2, `conv-1002`): 2026-10-17, `Đã đặt lịch`, **đã trả đủ**, chọn 2 ảnh, việc chỉnh ảnh `Hoàn thành`, **chưa có `finalFileLink`**; nhắc đã `Đã gửi`. → dùng cho `receive` 409 → Admin gắn link → `receive` 200, và "đổi lịch bị khóa".
* **`GS-1003`** (customer2, `conv-1003`): 2026-10-26, `Chờ cọc 30%`. → dùng cho hủy, bắt đầu cọc, từ chối chữ ký giả.
* Các booking seed **không** chạm 24/10/2026 (tránh ảnh hưởng R1). Số `GS-` sinh ra sau đó bắt đầu 1024.

---

## 8. Kiểm thử

### 8.1. Quy ước

`npm test` ⇒ `node --test --test-concurrency=1 test/` (một DB dùng chung nên **tuần tự**). Offline, dưới 5 phút, chạy trên DB rỗng trong `DATABASE_URL`. Test **tự tạo** trạng thái (reset schema + seed) — vì vậy dùng DB riêng `gradstudio_test`, không dùng DB đang dev. Mọi test gửi **HTTP thật** (`fetch`) tới app. Đặt tên theo §6. SMTP: test dựng một SMTP server giả cục bộ (`net` thuần) để bắt thư.

### 8.2. API của `test/helpers.js` (Tuấn giao ngày 1; người khác viết test theo đúng chữ ký này)

```js
export async function startApp()            // → { baseUrl, close(), pool }   (app.listen(0), JWT_SECRET/ APP_NOW/ VNP_* đặt trong helper)
export async function resetDb()             // drop schema + schema.sql + seed (BCRYPT_ROUNDS=4)
export async function login(app, name)      // name: linh|customer2|thao|mai|tuan|staff3|superadmin → token
export function client(app, token)          // → { get, post, put, patch, delete, postForm } mỗi hàm trả { status, body, headers }
export async function sql(app, text, params)// sắp xếp trạng thái trực tiếp bằng SQL (chỉ trong test)
```

Phúc thêm `test/helpers/vnpay.js` → `signVnpay(params, secret)` (cùng thuật toán với `vnpay.js`) để tạo kết quả cổng **hợp lệ trong test**; giá trị secret chỉ dùng cho test (không phải bí mật thật).

### 8.3. Chạy cổng thật một lần (thủ công)

Phúc đăng ký sandbox VNPay (`sandbox.vnpayment.vn/devreg`) ngày đầu để lấy `TmnCode` + `HashSecret`. Thẻ thử thông dụng của sandbox: ngân hàng **NCB**, số thẻ `9704198526191432198`, tên `NGUYEN VAN A`, ngày phát hành `07/15`, OTP `123456` — **phải kiểm lại trên trang cổng khi thử, vì có thể đổi**; ghi giá trị đã dùng được vào BACKEND.md §8. Thông tin đăng nhập sandbox đưa vào `marking.env` (không commit).

---

## 9. Việc nhóm KHÔNG làm (ghi BACKEND.md §10 trung thực)

* Khóa/mở khóa tài khoản Admin; sửa/xóa Admin.
* Sửa số người sau khi tạo booking; đổi nhân viên/extras sau khi tạo; Admin sửa giá.
* Hoàn tiền trong hệ thống; chủ động hủy giao dịch ở cổng; tự thử gửi lại e-mail; nút gửi lại.
* Kiểm trùng theo trang phục.
* Đăng ký/đăng nhập bằng mạng xã hội; sign-up công khai (khách demo do seed).

---

## 10. Checklist trước khi nộp (chạy từ **bản sao sạch**)

```sh
cd server && rm -rf node_modules && npm ci --ignore-scripts
cp .env.example .env     # đặt DATABASE_URL (DB rỗng), JWT_SECRET dài ngẫu nhiên, APP_NOW giữ nguyên
npm test
npm run seed && npm start
# trên server mới seed: gửi từng file docs/api/ và từng check trong BACKEND.md (seed lại trước mỗi file)
node ../tools/contract-check.mjs --only docs/api/04-bookings.md   # lặp cho từng file, mỗi lần seed lại
# bỏ JWT_SECRET → server phải dừng với thông báo
# client: npm run build; mở client/dist qua `npx vite preview` (proxy /api → 3001), mạng ngoài tắt
```

Zip **cả thư mục repo kèm `.git`**, bỏ `node_modules/`, `server/.env`, ảnh đã upload; **giữ** `client/dist/`. `marking.env` đính kèm riêng, không vào zip/git. Tên file: `<MSSV1>-<MSSV2>-<MSSV3>_<tổng điểm tự chấm>.zip` (MSSV tăng dần). Có `SELF_ASSESSMENT_REPORT.md`, `BACKEND.md` đủ 10 mục, `brief.md`, `AI-LOG.md` (`## PA#4`), file luật cho trợ lý (cập nhật cho server + danh sách "never").

---

## Phụ lục A — `server/src/db/schema.sql` (khung chốt; Tuấn chép nguyên, có thể thêm cột/chỉ mục nhưng **không đổi tên**)

```sql
CREATE TABLE users (
  id            text PRIMARY KEY,                 -- u-linh, u-thao, u-mai, ...
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  name          text NOT NULL UNIQUE,             -- tên hiển thị dùng trong clash-check ("Mai")
  role          text NOT NULL CHECK (role IN ('customer','admin','staff','superadmin')),
  skills        text[] NOT NULL DEFAULT '{}',     -- staff: makeup | photo | edit
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE revoked_tokens (jti text PRIMARY KEY, expires_at timestamptz NOT NULL);
CREATE TABLE settings (                           -- đúng 1 dòng
  id int PRIMARY KEY CHECK (id = 1),
  opening_min smallint NOT NULL, closing_min smallint NOT NULL,
  weekend_opening_min smallint NOT NULL, weekend_closing_min smallint NOT NULL,
  reminder_hours_before smallint NOT NULL
);
CREATE TABLE rooms (name text PRIMARY KEY);
CREATE TABLE staff_unavailability (
  id serial PRIMARY KEY, staff_id text NOT NULL REFERENCES users(id),
  day date NOT NULL, start_min smallint NOT NULL, end_min smallint NOT NULL, reason text
);
CREATE TABLE services (id text PRIMARY KEY, name text NOT NULL, from_price integer NOT NULL);
CREATE TABLE packages (
  id text PRIMARY KEY, service_id text NOT NULL REFERENCES services(id), name text NOT NULL,
  shoot_minutes smallint NOT NULL, edited_photos smallint NOT NULL,
  price integer NOT NULL, pricing text NOT NULL CHECK (pricing IN ('fixed','per_person')),
  min_headcount smallint, max_headcount smallint, includes_makeup boolean NOT NULL DEFAULT false
);
CREATE TABLE extras  (id text PRIMARY KEY, name text NOT NULL, price integer NOT NULL DEFAULT 0);
CREATE TABLE reviews (id text PRIMARY KEY, customer_name text NOT NULL, rating smallint NOT NULL, comment text NOT NULL);
CREATE TABLE sample_photos (id text PRIMARY KEY, alt text NOT NULL, url text NOT NULL);

CREATE TABLE conversations (
  id text PRIMARY KEY, customer_id text NOT NULL REFERENCES users(id),
  status text NOT NULL CHECK (status IN ('Chưa trả lời','Đang tư vấn','Đã chốt lịch','Hoàn thành')),
  day date, request jsonb,                        -- yêu cầu mới nhất của khách
  block_reason text,                              -- createBookingBlockedReason
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE messages (
  id text PRIMARY KEY, conversation_id text NOT NULL REFERENCES conversations(id),
  sender text NOT NULL CHECK (sender IN ('customer','admin')), body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE proposals (
  id text PRIMARY KEY, conversation_id text NOT NULL REFERENCES conversations(id),
  status text NOT NULL CHECK (status IN ('pending','agreed','declined','superseded')),
  day date NOT NULL, makeup_start smallint, makeup_end smallint,
  shoot_start smallint NOT NULL, shoot_end smallint NOT NULL, room text NOT NULL REFERENCES rooms(name),
  makeup_artist text, photographer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE bookings (
  id text PRIMARY KEY,                            -- GS-<n>
  conversation_id text NOT NULL UNIQUE REFERENCES conversations(id),   -- 1 hội thoại ↔ 1 booking
  proposal_id text NOT NULL REFERENCES proposals(id),
  customer_id text NOT NULL REFERENCES users(id),
  package_id text NOT NULL REFERENCES packages(id),
  headcount smallint,
  day date NOT NULL,
  makeup_start smallint, makeup_end smallint, shoot_start smallint NOT NULL, shoot_end smallint NOT NULL,
  room text NOT NULL REFERENCES rooms(name),
  makeup_artist_id text REFERENCES users(id), photographer_id text NOT NULL REFERENCES users(id), editor_id text NOT NULL REFERENCES users(id),
  extras text[] NOT NULL DEFAULT '{}',
  status text NOT NULL CHECK (status IN ('Chờ cọc 30%','Đã đặt lịch','Hoàn thành','Đã hủy')),
  payment_status text NOT NULL CHECK (payment_status IN ('Chờ cọc','Đã nhận cọc, chờ đổi giờ','Đã cọc 30%','Đã thanh toán đủ')),
  total integer NOT NULL, deposit integer NOT NULL, remaining_due integer NOT NULL,
  final_file_link text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE SEQUENCE booking_seq START 1024;
CREATE TABLE photos (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id), title text NOT NULL,
  url text NOT NULL, storage_key text,            -- NULL = ảnh mẫu tĩnh
  uploaded_by text REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE booking_selection (booking_id text NOT NULL REFERENCES bookings(id), photo_id text NOT NULL REFERENCES photos(id), PRIMARY KEY (booking_id, photo_id));
CREATE TABLE payments (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id),
  kind text NOT NULL CHECK (kind IN ('deposit','remaining')), amount integer NOT NULL,
  status text NOT NULL CHECK (status IN ('Chờ thanh toán','Đã thanh toán','Thất bại')),
  expires_at timestamptz NOT NULL, received_late boolean NOT NULL DEFAULT false,
  received_at timestamptz, raw_result jsonb, created_at timestamptz NOT NULL DEFAULT now()
);
-- tối đa MỘT khoản đang chờ cho mỗi (booking, kind): chặn tạo trùng khi mở nhiều tab
CREATE UNIQUE INDEX payments_one_pending ON payments (booking_id, kind) WHERE status = 'Chờ thanh toán';
CREATE TABLE jobs (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id), staff_id text NOT NULL REFERENCES users(id),
  work text NOT NULL CHECK (work IN ('Make-up','Chụp ảnh','Chỉnh ảnh')),
  status text NOT NULL DEFAULT 'Chưa bắt đầu' CHECK (status IN ('Chưa bắt đầu','Đang làm','Hoàn thành')),
  UNIQUE (booking_id, work)
);
CREATE TABLE reminders (
  id text PRIMARY KEY, booking_id text NOT NULL REFERENCES bookings(id), title text NOT NULL, body text NOT NULL,
  scheduled_at timestamptz NOT NULL, recipient text NOT NULL,
  email_status text NOT NULL DEFAULT 'Chờ gửi' CHECK (email_status IN ('Chờ gửi','Đã gửi','Gửi lỗi')),
  superseded boolean NOT NULL DEFAULT false, sent_at timestamptz
);
CREATE SEQUENCE conv_seq START 100;  CREATE SEQUENCE msg_seq START 2;  CREATE SEQUENCE photo_seq START 2;
CREATE SEQUENCE admin_seq START 2;
```

**Ghi chú thiết kế:** `payments_one_pending` là chốt chặn cuối cho B8.1 ở mức DB (hai request song song chỉ một request thắng; request thua bắt lỗi `23505` rồi trả `409`). `bookings.conversation_id UNIQUE` thực thi "1 hội thoại ↔ 1 booking". Lịch bận được tính bằng truy vấn trên `bookings` (+ `status IN ('Đã đặt lịch','Hoàn thành')`) và `staff_unavailability` — **không** cần bảng riêng.
