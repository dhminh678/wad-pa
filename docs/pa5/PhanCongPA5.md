# PHÂN CÔNG & KẾ HOẠCH — PA#5: HARNESS AND AI DOSSIER (GRADSTUDIO)

* **Hạn nộp:** 22:00 Thứ Tư **30/12/2026** (đề cũ ghi 23/12, đã dời). Nộp muộn dưới 2 giờ −20%, 2–24 giờ −50%, sau 24 giờ không nhận. Mục tiêu nội bộ: nộp trước 20:00 ngày 30/12.
* **Song song:** PA#4 vẫn nộp **trước 22:00 23/12**. Đến khi nộp xong PA#4, **không dời** `SELF_ASSESSMENT_REPORT.md`, `brief.md`, `BACKEND.md` của PA#4 khỏi gốc (zip PA#4 cần chúng). Tự đánh giá PA#5 soạn ở `docs/pa5/SELF_ASSESSMENT_REPORT.md`, chuyển lên gốc sau 23/12.
* **Rubric:** [`PA5-rubric-harness-and-ai-dossier.pdf`](PA5-rubric-harness-and-ai-dossier.pdf). PA#6 (slide, video, tự đánh giá) nộp riêng trước 05/01/2027.
* **Thành viên:** Nguyễn Anh Tuấn `23120184` · Lê Công Phúc `23120330` · Đặng Hồng Minh `24120090`

## 1. PA#5 chấm gì (tóm tắt rubric)

| # | Tiêu chí | Điểm | Người chấm xem gì |
|---|---|---:|---|
| 1 | Rules file và lịch sử thay đổi | 15 | `AGENTS.md` đọc trong 2 phút: stack, lệnh (giống `HARNESS.md`), quy ước, NEVER list của sản phẩm; lịch sử đổi trong học kỳ; ≥ 2 dòng truy được về sự cố §5 hoặc mục AI-LOG |
| 2 | Gate chạy được và **có thể đỏ** | 25 | formatter check + linter + test, mỗi cái một lệnh, xanh trên bản clone mới; **CI chạy đúng các lệnh đó mỗi lần push**; `checks/ci-runs.png` có run của **hơn một milestone**, có run đỏ rồi commit làm xanh; mỗi gate nêu một lần đỏ |
| 3 | Self-review: harness bắt được gì | 25 | ≥ 3 sự cố, ≥ 2 milestone, ≥ 1 do gate tự động bắt; mỗi sự cố có commit sửa và luật thêm sau đó (hoặc lý do không cần) |
| 4 | `AI-LOG.md` cả dự án | 20 | mọi milestone từ PA#2; **mục đã nộp PA#2–PA#4 giữ nguyên chữ** (thầy so với zip cũ); đính chính = dòng mới có ngày; mỗi thành viên có mục phần mình |
| 5 | Human gates | 10 | các bước không hoàn tác được: ai làm, ghi ở đâu; ≥ 1 việc nhóm không giao trợ lý (mục `Tool: none` hoặc Rejected); không bí mật nào từng vào git |
| 6 | Lịch sử commit của harness | 5 | mỗi thay đổi rules file / gate / AI-LOG là **commit riêng**, đúng lúc, message nói đổi gì và vì sao |

Nộp: zip repo có `.git`, không `node_modules`, `.env`; commit nộp gắn tag `final`. Ở gốc: bản build cuối (client + server), `AGENTS.md`, cấu hình gate + `.github/workflows/`, `HARNESS.md`, `AI-LOG.md`, `checks/gates-final.txt`, `checks/ci-runs.png`, `SELF_ASSESSMENT_REPORT.md` (PA#5). Tên `23120184-23120330-24120090_<tổng>.zip`.

## 2. Hiện trạng (15/12)

| Có | Chưa có |
|---|---|
| `AGENTS.md` có lịch sử từ 02/11 (10 commit) | **CI** (`.github/workflows/`) — chưa từng có |
| `cd server && npm test` (111 test) | **Formatter check** |
| `cd client && npm run lint` (oxlint), `npm run build`, `npm run test:pa4` | **Linter cho `server/`** |
| `tools/contract-check.mjs` chính thức | Pre-commit hook (không bắt buộc) |
| `AI-LOG.md` từ PA#2 (23 commit tháng 11, 44 commit tháng 12) | `HARNESS.md` mới là khung, `checks/` trống |

**Việc gấp nhất: dựng CI ngay trong tuần PA#4 (trước 23/12).** Rubric đòi `ci-runs.png` có run của hơn một milestone; CI dựng trước 23/12 thì có run thuộc PA#4 và PA#5. Không tạo lần đỏ giả: lần đỏ phải là lỗi thật (ví dụ lần đầu bật formatter check trên code chưa format, hoặc một push quên chạy lint).

## 3. Phân công

| Người | Việc | Hạn |
|---|---|---|
| **Tuấn** | (1) `.github/workflows/ci.yml`: job server (Node 22, service `postgres:17`, `npm ci --ignore-scripts`, `npm test`) + job client (`npm ci --ignore-scripts`, `npm run lint`, `npm run build`, `npm run test:pa4`), chạy mỗi push. (2) `HARNESS.md` §2, §3, §4 (đọc diff từng commit `AGENTS.md` để điền "dòng nào, vì sao"). (3) Cập nhật `AGENTS.md` theo §4 + lệnh gate, **mỗi lần một commit riêng**. (4) Cuối: clone mới, tag `final`, `checks/gates-final.txt`, `checks/ci-runs.png`, tự đánh giá, zip. | CI: 17/12; còn lại 29/12 |
| **Phúc** | (1) Formatter check (ví dụ Prettier `--check`, kiểm `npm view prettier scripts` không có install script) cho `server/` và `client/src/`, thêm vào CI; commit format toàn bộ là **commit riêng** và chỉ làm **sau khi nộp PA#4**. (2) Pre-commit hook nếu nhóm muốn (`.githooks/` + `git config core.hooksPath .githooks`, không dùng gói có install script). (3) `HARNESS.md` §6 Human gates. (4) Sự cố E (+ một sự cố PA#3 của Phúc) cho §5. | 20/12 (gate), 27/12 (§5–6) |
| **Minh** | (1) Linter cho `server/` (ví dụ `oxlint` như client), thêm vào CI; lỗi lint có sẵn: sửa trong commit riêng, **không tắt luật** (tắt luật = gate bị yếu, rớt một bậc). (2) §5: sự cố A, D, F (+ một sự cố PA#3), kiểm từng commit có thật và đúng nội dung. | 20/12 (gate), 27/12 (§5) |
| **Cả nhóm** | Mỗi việc nhờ trợ lý: một mục `AI-LOG.md` dưới heading mới `## PA#5`, ghi **ngay trong ngày**, commit riêng. §1 và §7 của `HARNESS.md`. Đọc chốt tự đánh giá. | 29/12 |

## 4. Quy tắc riêng của PA#5

1. **Không sửa chữ các mục AI-LOG cũ** (PA#2–PA#4): thầy so với các zip đã nộp. Đính chính thì thêm dòng mới có ngày.
2. Mỗi thay đổi `AGENTS.md`, file cấu hình gate, `ci.yml`, `AI-LOG.md` là **một commit riêng**, message nói đổi gì và **vì sao**; không gộp vào commit tính năng; không dồn vào tối cuối.
3. Không làm yếu gate để xanh (xóa/`.skip` test, nới assert, tắt luật lint, `eslint-disable`, bước CI không thể đỏ). Nếu buộc phải, ghi lý do vào `HARNESS.md` hoặc message của chính commit đó.
4. Không viết lại hay "dựng lại" lịch sử để đẹp (rubric tính như commit gộp).
5. Mọi commit nêu trong `HARNESS.md` phải mở được và đúng điều được kể.
6. Commit đúng tên người làm (`git config user.name` / `user.email`).

## 5. Mốc

| Ngày | Việc |
|---|---|
| 15–17/12 | Khung PA#5 (bản này); Tuấn dựng CI |
| 18–20/12 | Phúc formatter check, Minh server linter, vào CI |
| ≤ 23/12 22:00 | **Nộp PA#4** (zip PA#4 nén lại lần cuối) |
| 24/12 | Dời hồ sơ PA#4 (`SELF_ASSESSMENT_REPORT.md`, `brief.md`, `BACKEND.md` nếu cần) vào `docs/pa4/` bằng `git mv`; đưa tự đánh giá PA#5 lên gốc |
| 24–27/12 | `HARNESS.md` §2–§6 đầy đủ, `AGENTS.md` cập nhật theo timeline |
| 28–29/12 | Clone mới, tag `final`, `checks/gates-final.txt`, `checks/ci-runs.png`, tự đánh giá, đọc chéo |
| 30/12 trước 20:00 | Nộp zip PA#5 |
