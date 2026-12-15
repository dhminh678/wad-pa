# GradStudio PA#4 — Quy tắc cho trợ lý AI và thành viên

Áp dụng cho repository từ PA#4 (Back end in Express). Nguồn sự thật theo thứ tự: rubric `docs/pa4/PA4-rubric-express-back-end.pdf` → `docs/pa4/ThongNhatKyThuatPA4.md` (viết tắt **TN**) → `docs/api/` (contract) → `docs/pa4/PhanCongPA4.md`. Khi `docs/api/` mâu thuẫn với TN thì sửa contract trước rồi mới code. Tài liệu `docs/pa2/`, `docs/pa3/` là hồ sơ lưu trữ.

**PA#5 (harness, hạn 30/12/2026):** rubric `docs/pa5/PA5-rubric-harness-and-ai-dossier.pdf`, kế hoạch `docs/pa5/PhanCongPA5.md`, hồ sơ `HARNESS.md`. Lệnh gate trong file này, trong `HARNESS.md` §3 và trong CI phải là **cùng một bộ lệnh**.

## Stack server (chốt, không tự thay)

- **Node 22** (máy chấm dùng `node:22-slim`), ES modules, thư mục `server/` có `package.json` + `package-lock.json` riêng.
- **Express 5**, **PostgreSQL 17** qua driver `pg` — tìm DB **chỉ** bằng `DATABASE_URL`.
- Thư viện được phép: `express`, `pg`, `bcryptjs`, `jsonwebtoken`, `zod`, `multer`, `nodemailer`. Test dùng `node:test` + `fetch` có sẵn (không `supertest`).
- JWT HS256 cố định (`algorithms: ['HS256']` khi verify), payload `{sub, role, name, jti}`, `exp` ≤ 24 giờ. Role **chỉ** lấy từ token.
- Cổng thanh toán: VNPay sandbox, xác minh bằng chữ ký HMAC-SHA512 trên kết quả trả về qua trình duyệt.
- Cấu trúc module, chủ sở hữu thư mục và chữ ký hàm giữa module: TN §1.2, §5.2 và `PhanCongPA4.md` §2. Chỉ sửa thư mục của mình; `server/src/app.js` chỉ Tuấn sửa.

## Thứ tự làm việc bắt buộc

1. **Contract trước:** đổi endpoint/schema → sửa `docs/api/*.md`, thêm dòng `## Changes`, commit `docs(api): …`.
2. **Test trước, đỏ đúng lý do:** viết test tên bắt đầu bằng mã quy tắc (`R4 …`, `S5 …`), chạy thấy đỏ, commit `test(Rx): …`. Trong cùng test phải có request *thành công* để test không pass nhờ 404.
3. **Code sau:** `feat(Rx): …` cho đến khi xanh. Commit **trước** mỗi lần nhờ trợ lý để mỗi thay đổi của nó là một diff riêng.
4. Sau mỗi lần trợ lý sửa code: chạy `git diff -- server/test`; mọi thay đổi test không được yêu cầu → từ chối và ghi vào `AI-LOG.md` (mục Rejected).
5. Ghi prompt thật vào `docs/pa5/brief.md` (brief PA#4 đã nộp nằm ở `docs/pa4/brief.md`), ghi kết quả vào `AI-LOG.md` dưới `## PA#5` ngay sau mỗi tác vụ, commit riêng.

## Danh sách NEVER

- **Never** commit `.env`, `server/.env`, `marking.env` hay bất kỳ bí mật nào (mọi nhánh, mọi commit). Chỉ `server/.env.example` với placeholder.
- **Never** đặt bí mật hay fallback trong code (`process.env.JWT_SECRET || 'secret'`). Thiếu `JWT_SECRET` → server dừng kèm thông báo.
- **Never** đọc `process.env` ngoài `server/src/config.js`; mọi biến phải có trong `.env.example`.
- **Never** gọi `cors()` không có tùy chọn, never `Access-Control-Allow-Origin: *`, never echo origin lạ. Không dùng gói `cors`; chỉ so khớp chính xác `CORS_ORIGIN`.
- **Never** dựng câu SQL bằng template string hay `+` chứa dữ liệu request. Luôn `$1, $2…`; tên cột sort/filter qua danh sách trắng.
- **Never** sửa, nới, xóa, `.skip`, `.only` hay `todo` một test để cho qua; never sửa contract hay seed để cho qua. Không thể làm đúng → **dừng lại và báo**.
- **Never** thêm package có install script (kiểm `npm view <gói> scripts`); phải chạy được `npm ci --ignore-scripts`. Không dùng `bcrypt` native, `sharp`, ORM tải engine.
- **Never** tin trường tiền/trạng thái từ client: `price`, `total`, `deposit`, `remaining`, `amount` trong body → `400`; `status`/`paymentStatus` trong PATCH booking → `409`; never tin `status=success` không có chữ ký.
- **Never** tin tên file hay `Content-Type` khai báo của upload: kiểm byte đầu + kích thước, tên lưu do server đặt, phục vụ bằng content type ảnh.
- **Never** trả stack trace; mọi lỗi theo một error shape của `docs/api/README.md`.
- **Never** force-push, squash, rebase làm sai thứ tự `docs(api)` → `test` → `feat`, hay viết lại lịch sử.
- **Never** sửa chữ một mục `AI-LOG.md` đã nộp (PA#2–PA#4); đính chính bằng dòng mới có ngày.
- **Never** làm yếu một gate để xanh (xóa/`.skip` test, nới assert, tắt luật lint, `eslint-disable`, bước CI không thể đỏ); buộc phải thì ghi lý do vào `HARNESS.md` hoặc message của chính commit đó.
- **Never** gộp thay đổi `AGENTS.md`, cấu hình gate, `.github/workflows/` hay `AI-LOG.md` vào commit tính năng: mỗi thay đổi một commit, message nói đổi gì và vì sao.
- **Never** viết mẫu bỏ qua hay loại trừ chỉ theo tên khi tên đó cũng là thư mục code (`uploads/` trong `.gitignore`, `robocopy /XD uploads` đều bỏ luôn `server/src/uploads/`): neo theo gốc (`/uploads/`, đường dẫn đầy đủ) rồi kiểm `git status` hoặc `npm ci` + `npm test` trên một bản clone mới.
- **Never** thêm role switcher, nút demo gây hiểu nhầm hay giao dịch thật ngoài sandbox.

## Kiểm tra "xong"

Trong `server/`: `npm ci --ignore-scripts` → `npm run lint` (Oxlint, `--deny-warnings`, kiểm `src/` và `test/`) → `npm test` (offline, tuần tự, trên DB rỗng của `DATABASE_URL`) → `npm run seed` → `npm start` → `node ../tools/contract-check.mjs --only <file>` (seed lại trước mỗi file) → các check trong `BACKEND.md`. Báo chính xác kết quả và mọi giới hạn chưa kiểm chứng.

Trong `client/`: `npm ci --ignore-scripts` → `npm run lint` → `npm run build` → `npm run test:pa4` (cần `server/` đã `npm ci` và `DATABASE_URL` trỏ DB test rỗng). CI `.github/workflows/ci.yml` chạy đúng các lệnh server/client này mỗi lần push; thêm gate mới thì sửa cả ba chỗ: file này, `HARNESS.md` §3, `ci.yml`.

## Front end (kế thừa PA#3)

- Ứng dụng React/Vite/React Router trong `client/`; gọi API bằng đường dẫn tương đối `/api/...`, không hardcode host/cổng. `client/dist/` build lại ở cuối PA#4.
- Giữ loading, error/retry, empty, validation, keyboard/focus, responsive; `401` đưa về `/login` kèm thông báo; lý do lỗi của server hiện trên màn hình.
- Ảnh giao diện ở `client/public/assets/images/`; không xóa ảnh còn được tham chiếu.
- `mock/server.mjs` + `mock/data/` giữ lại để đối chiếu hành vi; không phải backend chấm điểm.

## Repository

- Thư mục gốc chỉ giữ `README.md`, `BACKEND.md` (contract-check đọc tài khoản demo ở đây), `AGENTS.md`, `AI-LOG.md`, hồ sơ PA#5 (`HARNESS.md`, `SELF_ASSESSMENT_REPORT.md`, `checks/`, `.github/workflows/`) và `server/`, `client/`, `docs/`, `mock/`, `tools/`. Hồ sơ PA#4 đã nộp (`brief.md`, `SELF_ASSESSMENT_REPORT.md`) ở `docs/pa4/`. Hồ sơ PA#2 nằm ở `docs/pa2/` (prototype trong `docs/pa2/prototype/`), PA#3 ở `docs/pa3/` (`FRONTEND.md`, tự đánh giá, README cũ) — chỉ để tra cứu, không sửa theo PA#4.
- Không xóa file vì tên có PA#2/PA#3; muốn gỡ hay dời thì ghi vào `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` trước và dùng `git mv`.
- Giữ `.git/`, history, contract, mock, test và evidence. Commit theo phần việc, đúng Git identity của người làm.
