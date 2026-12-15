# GradStudio — PA#4 Back end in Express

GradStudio là hệ thống đặt lịch chụp ảnh tốt nghiệp: khách hàng tư vấn và đặt lịch, studio xử lý trùng lịch, cọc 30% qua VNPay sandbox, nhân viên nhận việc và tải ảnh xem trước, hệ thống nhắc lịch qua e-mail.

PA#4 thay mock API của PA#3 bằng back end thật: **Node 22 + Express 5 + PostgreSQL 17** trong [`server/`](server/), theo hợp đồng API trong [`docs/api/`](docs/api/). Front end React/Vite của PA#3 trong [`client/`](client/) gọi API bằng đường dẫn tương đối `/api/...`.

> **Đang làm (Ngày 1/7).** Đã có khung server, seed, đăng nhập/đăng xuất JWT. Các endpoint khác đang được làm theo [`docs/pa4/PhanCongPA4.md`](docs/pa4/PhanCongPA4.md); phần chưa xong ghi ở mục 10 của [`BACKEND.md`](BACKEND.md).

## Chạy nhanh

Hướng dẫn đầy đủ, bảng biến môi trường và tài khoản demo nằm trong [`BACKEND.md`](BACKEND.md). Cần Node.js 22 và một database PostgreSQL 17 **rỗng**.

```powershell
Set-Location server
npm ci --ignore-scripts
Copy-Item .env.example .env   # điền DATABASE_URL và một JWT_SECRET dài, ngẫu nhiên
npm run seed                  # tạo lại schema và dữ liệu demo, chạy nhiều lần vẫn ra cùng trạng thái
npm start                     # http://localhost:3001/api
```

`npm test` chạy offline, tuần tự, và **xóa rồi seed lại** database trong `DATABASE_URL`, nên hãy trỏ nó tới một database test riêng.

Front end (terminal thứ hai):

```powershell
Set-Location client
npm ci
npm run dev        # Vite chuyển /api và /uploads tới http://localhost:3001
```

Kiểm tra một file hợp đồng trên dữ liệu seed mới (seed lại trước mỗi file):

```powershell
node tools/contract-check.mjs --only 01-auth.md
```

## Cấu trúc repository

| Đường dẫn | Nội dung |
|---|---|
| [`server/`](server/) | Back end PA#4: `package.json`, `package-lock.json`, `.env.example`, `src/` (module theo phần việc), `test/` (`node:test`). |
| [`docs/api/`](docs/api/) | Hợp đồng API — nguồn sự thật cho endpoint, ví dụ và mã lỗi. |
| [`client/`](client/) | Front end React/Vite kế thừa PA#3; `client/dist/` build lại ở cuối PA#4. |
| [`BACKEND.md`](BACKEND.md) | Hồ sơ nộp PA#4: nhóm, cách chạy, tài khoản demo, dữ liệu, quy tắc R1–R9 và S1–S5, upload, đăng nhập, thanh toán, quyết định, phần chưa làm. |
| [`SELF_ASSESSMENT_REPORT.md`](SELF_ASSESSMENT_REPORT.md) | Tự đánh giá PA#5 (khung). Bản PA#4: [`docs/pa4/SELF_ASSESSMENT_REPORT.md`](docs/pa4/SELF_ASSESSMENT_REPORT.md). |
| [`HARNESS.md`](HARNESS.md), [`checks/`](checks/) | Hồ sơ harness PA#5: gate, cách chạy, lịch sử rules file, sự cố, human gates; output gate và ảnh CI. |
| [`AGENTS.md`](AGENTS.md) | Quy tắc cho trợ lý AI và thành viên (stack, thứ tự làm việc, danh sách "never"). |
| [`AI-LOG.md`](AI-LOG.md) | Nhật ký AI cả dự án (PA#2, PA#3, `## PA#4`, `## PA#5`). Prompt thật: PA#4 ở [`docs/pa4/brief.md`](docs/pa4/brief.md), PA#5 ở [`docs/pa5/brief.md`](docs/pa5/brief.md). |
| [`docs/pa4/`](docs/pa4/) | Rubric, brief, thống nhất kỹ thuật, phân công, ghi chú nội bộ và hồ sơ đã nộp của PA#4 (`brief.md`, `SELF_ASSESSMENT_REPORT.md`). |
| [`docs/pa5/`](docs/pa5/) | Rubric, phân công và brief PA#5. |
| [`mock/`](mock/) | Mock API PA#3, giữ để đối chiếu hành vi; **không** phải back end chấm điểm. |
| [`tools/contract-check.mjs`](tools/contract-check.mjs) | Chạy các ví dụ trong `docs/api/` với server đang chạy. |
| [`docs/pa3/`](docs/pa3/), [`docs/pa2/`](docs/pa2/), [`docs/pa1/`](docs/pa1/) | **Lưu trữ** các mốc trước, xem bên dưới. |

## Hồ sơ các mốc trước (lưu trữ)

Các file này không được chấm trong PA#4 và không phải hướng dẫn chạy hiện hành. Chúng được dời khỏi thư mục gốc ngày 10/12/2026 bằng `git mv`; lịch sử từng file xem bằng `git log --follow <đường dẫn>`. Danh sách dời nằm trong mục 6 của [`docs/pa3/REPOSITORY_CLEANUP_REPORT.md`](docs/pa3/REPOSITORY_CLEANUP_REPORT.md).

- **PA#3 — React front end:** [README cũ](docs/pa3/README-goc-PA3.md) (chạy mock, chế độ mock, script hồi quy), [`FRONTEND.md`](docs/pa3/FRONTEND.md), [tự đánh giá PA#3](docs/pa3/SELF_ASSESSMENT_REPORT.md), [bằng chứng kiểm thử](docs/pa3/evidence/).
- **PA#2 — prototype HTML/CSS:** [`docs/pa2/prototype/`](docs/pa2/prototype/) (mở trực tiếp `index.html`), báo cáo kiểm tra [`docs/pa2/checks/`](docs/pa2/checks/), ảnh [`docs/pa2/screenshots/`](docs/pa2/screenshots/), [mô tả prototype](docs/pa2/PROTOTYPE.md).
- **PA#1 — Figma:** [`docs/pa1/`](docs/pa1/).
