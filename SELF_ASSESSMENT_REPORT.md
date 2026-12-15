# Báo cáo tự đánh giá — GradStudio PA#4 (Back end in Express)

> **Bản nháp 15/12/2026 (Tuấn) — chưa chốt.** Điểm và minh chứng điền theo các lần kiểm tra đến 15/12; cả nhóm đọc lại và chốt sau T11 chính thức và bản sạch. Báo cáo PA#3 đã dời sang [`docs/pa3/SELF_ASSESSMENT_REPORT.md`](docs/pa3/SELF_ASSESSMENT_REPORT.md).
>
> Rubric yêu cầu: một hàng cho mỗi tiêu chí, điểm nhóm nhận, minh chứng trỏ tới một file, một test, một check trong `BACKEND.md` hoặc một commit, và một đoạn ngắn về việc chưa làm được. **Tổng trong bảng là số trong tên file zip.** Tiêu chí nào nhận điểm mà không có dòng minh chứng sẽ bị tính là "nhận mà không làm" khi so lệch. Nếu Classroom có template riêng, chép nội dung sang đúng template đó.

## 1. Nhóm

| Họ tên | MSSV |
|---|---|
| Nguyễn Anh Tuấn | 23120184 |
| Lê Công Phúc | 23120330 |
| Đặng Hồng Minh | 24120090 |

## 2. Điểm theo tiêu chí

| # | Tiêu chí | Tối đa | Tự chấm | Minh chứng (file · test · check trong `BACKEND.md` · commit) |
|---|---|---:|---:|---|
| 1 | The contract, served | 15 | 14 | `tools/contract-check.mjs` (bản chính thức, `25883bc`), seed + start lại trước từng file: 01 = 23, 02 = 1, 03 = 8, 04 = 7, 05 = 18, 06 = 21, 07 = 19 PASS, 0 FAIL; "every endpoint in the table has an example (26/26)". Lỗi theo một error shape, `400` kèm `fields`, JSON hỏng → `400`, route không có → `404`: `server/test/APP-errors.test.js`, `ADMIN-accounts-settings.test.js` (`bad settings give 400 with one message per field`), `S1-injection.test.js`. Mỗi thay đổi contract có dòng `## Changes` trong `docs/api/*.md`. Trừ 1: chưa rà từng trường bắt buộc của mọi `POST`/`PUT`/`PATCH`. |
| 2 | The rules R1–R9 | 15 | 14 | Mỗi quy tắc có test tên bắt đầu bằng mã (`server/test/R1-…` → `R9-reminders.test.js`). `BACKEND.md` §5.1: request R1–R8 chạy bằng công cụ chính thức `--strict-values` trên seed mới, 0 FAIL; R9 bằng `npm run reminders` + Mailpit (1 sent, lần 2 0 sent). R8: thanh toán thật trên VNPay sandbox cọc 30% `GS-1003` và 70% `GS-1001` (AI-LOG 14/12, Phúc). Trừ 1 dự phòng cho request riêng của người chấm. |
| 3 | The whole flow on the real API | 10 | 9 | G1–G11 trên `client/dist` + API thật, khởi động lại không seed, đổi `JWT_SECRET` → về `/login` kèm thông báo; upload và mở ảnh đúng người (CHANGELOG-NOI-BO 14/12, AI-LOG 14/12 Tuấn). Lý do của server hiện trên màn hình (09:00 Mai bận, upload HTML bị từ chối). T11 chính thức 15/12 (Tuấn, chạy tay): G1–G11 trên bản build, trả cọc 540.000đ và 70% 1.260.000đ bằng thẻ NCB trên VNPay sandbox, đạt (AI-LOG 15/12). Trừ 1: không lưu mã giao dịch của lần này vì đã seed lại; đổi `JWT_SECRET` đạt; khởi động lại không seed chỉ có bằng chứng từ lần 14/12 (lần này đã seed lại trước khi chạy lại). |
| 4 | Structure, database and seed | 5 | 5 | `server/src/` chia module (`auth/`, `bookings/`, `conversations/`, `payments/`, `uploads/`, …, `http/`); chỉ `server/src/config.js` đọc `process.env`; schema `server/src/db/schema.sql`; `SEED-repeatable.test.js` (seed hai lần cùng trạng thái); DB chỉ qua `DATABASE_URL`. |
| 5 | Sign-in, JWT and roles | 10 | 10 | `AUTH-jwt.test.js` (HS256, `exp` ≤ 24h, sai mật khẩu và e-mail lạ cùng một `401`, không token / sai secret / `alg:none` / hết hạn / sửa payload → `401`, logout), `AUTH-roles.test.js` (role chỉ từ token, không lấy từ query/header/body; token hết hiệu lực khi tài khoản đổi role hoặc bị khóa), `ADMIN-accounts-settings.test.js` (tạo Admin từ chối trường `role`); `users` chỉ có `password_hash` (`SEED creates the 7 demo accounts with hashed passwords only`); `BACKEND.md` §7 (sessionStorage và lý do; đăng xuất xóa token). |
| 6 | The five security flaws S1–S5 | 15 | 14 | `S1-injection`, `S2-secrets`, `S3-cors-default` + `S3-cors`, `S5-uploads`, các test `S4 …`/`S1 S4 …` trong từng module; `BACKEND.md` §5.1 S1–S4 và §6 (chạy bằng công cụ chính thức, 0 FAIL); không SQL dựng từ chuỗi, lịch sử git không có `.env`/`marking.env` (AI-LOG 13/12 T9). Trừ 1 dự phòng cho request riêng của người chấm. |
| 7 | Tests | 10 | 7 | `npm test` 111/111, offline, ~2,2 phút. Có test cho từng R1–R9, S1–S5, gửi HTTP thật. Test đỏ trước có commit riêng cho R4, R5/R6, R8, R9, G8 (Phúc), S1–S3, S5, auth, admin (Tuấn), R2 (Minh, ngày 13/12). **Điểm yếu:** test R1, R7 (và hai file R2) vào cùng commit với code ở `e611471`, nên không chứng minh được viết trước (AI-LOG 13/12, mục kiểm tra thứ tự commit của Minh). |
| 8 | The brief and the rules file | 5 | 5 | `brief.md` §0 (prompt khung: `docs/api/`, R1–R9, S1–S5, thứ tự test đỏ → code, không sửa test/contract/seed, thư viện, biến `.env.example`, không gói có install script, cách kiểm "xong") và các prompt thật theo thứ tự; `AGENTS.md` (stack server + danh sách NEVER). |
| 9 | `AI-LOG.md` | 10 | 9 | `## PA#4`: mỗi tác vụ có Tool, Request, Changed (hash commit), Rejected, Checked; nhiều mục ghi lỗi trợ lý và cách bắt được (ví dụ 13/12 T9: test S1 xanh ngay → đột biến bỏ `checkIds`; 14/12: checker tự viết khác bản chính thức). `git diff -- server/test` được ghi sau mỗi lần sửa. |
| 10 | Commit history | 5 | 3 | Phần lớn theo `docs(api)` → `test(...)` → `feat/fix(...)`, mỗi quy tắc một commit, đúng tên người làm. Trừ: `e611471` gộp contract + test + code của chat/lịch/booking; `dc3f155` ghi chung chung ("rubik mới và contrac mới"). Không viết lại lịch sử. |
| | **Tổng** | **100** | **90** | Bản nháp 15/12/2026 — chốt lại sau T11 chính thức và bản sạch. |

## 3. Những gì chưa làm được

Khớp với mục 10 "Not done" của [`BACKEND.md`](BACKEND.md):

- Không hoàn tiền tự động qua cổng (nhận tiền sau hạn, cọc khi lịch đã bị chiếm, booking đã thu tiền bị hủy): Admin thấy và hoàn ngoài hệ thống.
- E-mail nhắc lịch gửi lỗi (`Gửi lỗi`) không tự gửi lại, không có nút gửi lại.
- Sau khi tạo booking không đổi được gói, số người, nhân sự, extras; không kiểm trùng trang phục.
- Bằng chứng "test trước" của R1, R7 (và hai file test R2) không có trong lịch sử: test và code vào cùng commit `e611471`.
- Bước thành công của R4/R8 chỉ cổng VNPay tạo được: check trong `BACKEND.md` thể hiện bằng các lần bị từ chối, test dùng kết quả ký bằng `server/test/helpers/vnpay.js`, và đã thử thật trên sandbox.

> **Bản sạch trên Node 22 (15/12):** `node:22-slim` (Node 22.24.0) trên bản clone sạch — `npm ci --ignore-scripts` OK, `npm test` 111/111, seed, start, contract-check chính thức 7 file 0 FAIL (AI-LOG 15/12). Link bài PO đã có trong `BACKEND.md` §9.
>
> **Còn phải làm trước khi nộp:** chốt lại điểm và tổng ở bảng trên (tổng = số trong tên file zip).
