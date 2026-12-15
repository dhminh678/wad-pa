# Repository Cleanup Report — GradStudio PA#3

**Ngày audit:** 30/11/2026; **đối chiếu rubric và cập nhật:** 01/12/2026
**Phạm vi:** cấu trúc, Git, tài liệu, prototype PA#2, React/Vite, mock, cấu hình, dependency và bằng chứng.
**Git lúc bắt đầu:** `main` đồng bộ `origin/main`; working tree sạch; lịch sử Git được giữ nguyên.

## 1. Bảng phân loại audit

| File/Folder | Trạng thái | Lý do | Đề xuất |
|---|---|---|---|
| `.git/` | Đang sử dụng | Chứa lịch sử commit và thông tin nhánh PA#3. | **KEEP** — không sửa hoặc xóa. |
| `client/src/`, `client/public/`, `client/index.html` | Đang sử dụng | Mã React/Vite, entry point, favicon và nguồn ảnh được ứng dụng phục vụ. | **KEEP**. |
| `client/public/favicon.svg` | Đang sử dụng | Được `client/index.html` tham chiếu; hiện là biểu tượng mặc định kiểu Vite. | **KEEP/REVIEW** — đang hoạt động; đổi sang logo GradStudio chỉ khi nhóm có asset nhận diện được duyệt. |
| `client/dist/` | Đầu ra build | Thư mục bị Git ignore; cần bản build mới để xem/đóng gói PA#3. | **KEEP/REBUILD** sau cleanup. |
| `client/package.json`, `client/package-lock.json`, `client/vite.config.js` | Đang sử dụng | Khai báo scripts/dependency và cấu hình proxy dev/preview. | **KEEP**; không gỡ dependency trong đợt cleanup. |
| `mock/`, `tools/`, `docs/api/` | Đang sử dụng | Mock API/dữ liệu, contract checker và hợp đồng API. | **KEEP**. |
| `index.html`, `studio.html`, `booking.html`, `styles.css` ở root | Được kế thừa | Là prototype gốc PA#2, được `docs/pa2/PROTOTYPE.md` và phân công PA#3 tham chiếu để chứng minh nền tảng kế thừa; không phải entry point React. | **KEEP**; ghi rõ đây là tư liệu prototype PA#2. |
| `checks/`, `screenshots/` ở root | Bằng chứng PA#2 | Chứa báo cáo kiểm tra và ảnh theo rubric PA#2; được tài liệu PA#2 tham chiếu. | **KEEP**; không dùng làm bằng chứng PA#3. |
| `docs/pa2/` | Tài liệu cũ có giá trị lưu trữ | Chứa brief, prototype, rule file và tự đánh giá của PA#2; nội dung hỗ trợ truy nguyên quá trình kế thừa. | **KEEP/ARCHIVE**; thêm nhãn lưu trữ, không trình bày là cách chạy PA#3. |
| `docs/pa1/` | Tư liệu mốc trước | `docs/pa2/PROTOTYPE.md` dẫn tới tài liệu PA#1. | **KEEP**. |
| `docs/pa3/PhanCongPA3.md`, `ThongNhatKyThuatPA3.md`, rubric và brief PDF | Căn cứ PA#3 | Chứa yêu cầu môn học, ranh giới công việc và quyết định kỹ thuật. | **KEEP**; xem phần lịch là kế hoạch/lịch sử, không thay bằng hướng dẫn chạy. |
| `docs/pa3/evidence/` | Bằng chứng PA#3 | Có báo cáo theo luồng, tích hợp, mock modes, responsive, negative business và W3C. | **KEEP** toàn bộ. Rubric không yêu cầu báo cáo riêng cho từng G; báo cáo hiện có là minh chứng bổ sung cho file tự đánh giá duy nhất. |
| `client/src/assets/hero.png` | Không còn sử dụng | Không có import hoặc tham chiếu trong source/tài liệu đã rà; ảnh sản phẩm đang dùng nằm trong `client/public/assets/images/`. | **REMOVE** sau khi lưu danh sách này trong báo cáo. |
| `client/src/assets/react.svg` | Scaffold không dùng | Không có import hoặc tham chiếu trong source/tài liệu đã rà. | **REMOVE** sau khi lưu danh sách này trong báo cáo. |
| `client/src/assets/vite.svg` | Scaffold không dùng | Không có import hoặc tham chiếu trong source/tài liệu đã rà. | **REMOVE** sau khi lưu danh sách này trong báo cáo. |
| `client/public/icons.svg` | Chưa xác định | Không tìm thấy tham chiếu trong app; file là sprite nhiều icon, mục đích hiện tại chưa được xác nhận. | **REVIEW** — giữ nguyên trong lượt này. |
| `GradStudio-PA3.zip` | Không có trong working tree | Báo cáo tích hợp nhắc một archive lịch sử, nhưng file không nằm trong root hiện tại. | Không có gì để xóa; tạo lại sau commit/build cuối. |
| `client/README.md` | Tài liệu scaffold cũ | Nội dung mặc định React + Vite, không mô tả GradStudio. | **UPDATE** thành chỉ dẫn PA#3 và liên kết tài liệu gốc. |
| `README.md`, `FRONTEND.md` | Tài liệu PA#3 cần đồng bộ | README còn nói đang phát triển; FRONTEND chưa liệt kê đầy đủ kiểm tra mới và còn các giới hạn tích hợp cũ cần được đặt đúng ngữ cảnh. | **UPDATE** theo code, test report và trạng thái hiện tại. |
| `SELF_ASSESSMENT_REPORT.md` | Tài liệu lỗi thời | Bản nháp 27/11 còn ghi nhiều luồng chưa tích hợp và tự chấm chưa cập nhật. | **UPDATE** bằng ma trận minh chứng hiện tại; không tự đặt điểm thay nhóm. |
| `brief.md`, `AI-LOG.md` | Hồ sơ PA#3 và lịch sử PA#2 | `brief.md` ghi prompt PA#3; `AI-LOG.md` hiện giữ lịch sử PA#2 ở phía trên và tiếp tục bằng mục `## PA#3` ở bên dưới, đúng rubric. | **KEEP/UPDATE**; không xóa lại log PA#2, tiếp tục thêm tác vụ PA#3 dưới đúng heading. |
| Root `AGENTS.md` | Chưa có | Chỉ tồn tại rule PA#2 trong thư mục archive, không có hướng dẫn phát triển PA#3 tại root. | **CREATE** hướng dẫn hiện hành cho React/API PA#3. |
| `docs/pa2/AGENTS.md`, `README.md`, `PROTOTYPE.md`, `SELF_ASSESSMENT_REPORT.md` | Tài liệu PA#2 có thể gây nhầm nếu mở riêng | Các hướng dẫn tĩnh là đúng với mốc PA#2 nhưng không phải lệnh chạy PA#3. | **UPDATE** thêm nhãn lưu trữ và chỉ đường về root README/AGENTS. |
| `docs/pa3/evidence/integration/INTEGRATION_TEST_REPORT.md` | Báo cáo cũ cần ghi follow-up | Phần giới hạn còn nói regression các mock mode/responsive vẫn dự kiến, trong khi báo cáo các lượt đó đã có. | **UPDATE** phần follow-up và tình trạng ZIP lịch sử. |
| `docs/pa3/evidence/FINAL_QA_SUMMARY.md` | Báo cáo cũ chưa nhất quán | Có chỗ ghi người dùng xác nhận 11/11 W3C PASS và chỗ khác vẫn yêu cầu kiểm tra lại. | **UPDATE** theo xác nhận manual mới nhất; giữ rõ lần POST tự động 403. |
| `docs/pa3/evidence/mock-modes/MOCK_MODE_TEST_REPORT.md` | Báo cáo lịch sử | Lượt 114 case có một BLOCKED do dịch vụ W3C tự động, không phải lỗi nghiệp vụ. Kết quả manual W3C được ghi ở báo cáo riêng. | **UPDATE** thêm follow-up, giữ nguyên số liệu 113 PASS / 0 FAIL / 1 BLOCKED của lượt đó. |

## 2. Các file dự kiến loại bỏ — đã liệt kê trước khi xóa

Chỉ ba asset dưới đây được xác nhận không có import/reference và không thuộc bằng chứng/rubric. Chúng đã được xóa sau khi bảng audit này được tạo:

- `client/src/assets/hero.png`
- `client/src/assets/react.svg`
- `client/src/assets/vite.svg`

Không xóa các HTML PA#2, stylesheet gốc, ảnh dùng chung, bằng chứng, dữ liệu mock, dependency, file lock hoặc Git history.

## 3. Tài liệu đã đồng bộ

README, FRONTEND, client README, brief, AI log, self-assessment, AGENTS và các báo cáo QA trong bảng phân loại đã được cập nhật. Nội dung kế hoạch/phân công và quyết định kỹ thuật PA#3 được giữ làm căn cứ; trạng thái hồi quy được ghi thêm, không xóa lịch sử kế hoạch.

## 4. Kiểm tra sau cleanup

| Kiểm tra | Kết quả |
|---|---|
| `git status` | Working tree liệt kê đúng các tài liệu cập nhật, ba asset đã xóa và báo cáo cleanup; không có thay đổi seed/mock/dependency. |
| `npm run lint` (`client/`) | **PASS**, exit 0; có 1 warning `resultFor` chưa dùng tại `tests/mock-mode-regression.mjs:827`. |
| `npm run build` (`client/`) | **PASS**; build mới tạo `client/dist/index.html` cùng CSS/JS production. |
| `node --check mock/server.mjs` và test runners | **PASS**; cú pháp của mock server, bốn test runners và contract checker hợp lệ. |
| Contract checker | **PASS 100%** — 57 ví dụ, 24 endpoint, 0 FAIL; mock riêng ở port 3002 vì port 3001 đã bận. |
| Mock-mode routes | **113 PASS, 0 FAIL, 1 BLOCKED / 114 case**; blocked chỉ là online validator automation (403/502). Luồng UI/role/API và tải ảnh được assertion. |
| Negative business | **7/7 PASS**, seed không đổi. Lệnh `npm run test:negative-business` hoàn tất sau khi chạy đủ thời gian cho toàn bộ case. |
| Responsive | Báo cáo đã có **21 PASS**; không chạy lại vì cleanup không sửa CSS/layout. Runner đã qua `node --check`. |
| W3C | Người dùng đã xác nhận thủ công **11/11 PASS, 0 Errors**. Không chạy lại capture để giữ nguyên snapshot đã kiểm tra; runner qua `node --check`, automated Nu trước đây bị chặn. |
| Markdown/HTML links | **PASS** — 25 Markdown files không có relative link thiếu; local targets của HTML root và Vite entry tồn tại. |
| `git diff --check` | **PASS** sau khi loại bỏ khoảng trắng thừa khỏi báo cáo mock-mode. |

## 5. Đối chiếu rubric và mục còn cần nhóm hoàn tất

- Rubric PA#3 yêu cầu **một** `SELF_ASSESSMENT_REPORT.md` trong ZIP, gồm một dòng cho mỗi 9 tiêu chí rubric, điểm nhóm tự chấm, minh chứng trỏ tới file/route/example/commit và phần ngắn nêu việc chưa hoàn thành. Rubric không yêu cầu báo cáo riêng cho G1–G11; evidence theo G hiện có chỉ là tài liệu bổ trợ. Không tạo thêm báo cáo tổng hợp G1–G11.
- `SELF_ASSESSMENT_REPORT.md` ở root đã có đủ 9 dòng tiêu chí và minh chứng; nhóm cần chốt điểm/tổng theo template trên Classroom trước khi đặt tên ZIP. Template Classroom không có bản riêng trong working tree nên nội dung được đối chiếu theo yêu cầu cụ thể ghi trong rubric PDF.
- Thống nhất tên ZIP sau khi nhóm chốt điểm và tạo commit cuối; báo cáo này không tự gán điểm.
- `client/public/icons.svg` chưa được xóa do chưa rõ mục đích dù không có tham chiếu trong app.

## 6. PA#4 — sắp xếp lại thư mục gốc (10/12/2026)

**Lý do:** rubric PA#4 ("Where things go", "What you hand in") chấm `server/`, `docs/api/`, `client/`, `BACKEND.md`, `brief.md`, `AI-LOG.md`, file luật cho trợ lý và một `SELF_ASSESSMENT_REPORT.md` **cho PA#4** ở gốc. Prototype PA#2 và các báo cáo PA#3 còn nằm ở gốc dễ làm người chấm (và trợ lý AI) nhầm với bài PA#4.

**Nguyên tắc:** chỉ **dời** bằng `git mv` (lịch sử từng file còn nguyên, xem bằng `git log --follow`), **không xóa** file nào. Liên kết tương đối trỏ tới file đã dời được sửa trong cùng commit; nội dung lịch sử (số liệu, nhận xét, điểm) không đổi.

| Vị trí cũ | Vị trí mới | Ghi chú |
|---|---|---|
| `index.html`, `studio.html`, `booking.html`, `styles.css` | `docs/pa2/prototype/` | Prototype tĩnh PA#2. Đường dẫn ảnh sửa thành `../../../client/public/assets/images/…` nên vẫn mở trực tiếp được; không xóa ảnh nào. |
| `checks/` | `docs/pa2/checks/` | Báo cáo kiểm tra PA#2; dời cùng `screenshots/` nên liên kết `../screenshots/…` giữ nguyên. |
| `screenshots/` | `docs/pa2/screenshots/` | Ảnh minh chứng PA#2. |
| `FRONTEND.md` | `docs/pa3/FRONTEND.md` | Tài liệu nộp PA#3 (route, chế độ mock). `tools/contract-check.mjs` đọc tài khoản ở `BACKEND.md`, dự phòng `docs/pa3/FRONTEND.md`. |
| `SELF_ASSESSMENT_REPORT.md` (PA#3) | `docs/pa3/SELF_ASSESSMENT_REPORT.md` | Gốc có file mới cho PA#4 (khung 10 tiêu chí, điểm điền ở T12). |
| `README.md` (PA#3) | `docs/pa3/README-goc-PA3.md` | Gốc có README mới cho PA#4; hướng dẫn chạy mock/các script hồi quy PA#3 vẫn ở bản lưu trữ. |

**Giữ nguyên ở gốc:** `AGENTS.md`, `AI-LOG.md` (lịch sử PA#2/PA#3 ở trên, `## PA#4` ở dưới, đúng rubric), `brief.md`, `BACKEND.md`, `client/`, `server/`, `docs/`, `mock/`, `tools/`, `.gitignore`.

## 7. PA#5 — dời hồ sơ PA#4 khỏi thư mục gốc (15/12/2026)

**Lý do:** rubric PA#5 ("What you hand in") đòi ở gốc `SELF_ASSESSMENT_REPORT.md` **của PA#5**, `HARNESS.md`, `checks/`, cấu hình gate, `AI-LOG.md` cả dự án và rules file. Hồ sơ PA#4 đã nén nộp ở commit `39c7a80` (tag cục bộ `pa4-submitted`); nếu cần nén lại PA#4 thì nén từ tag đó.

**Nguyên tắc:** chỉ dời bằng `git mv`, không xóa, không sửa nội dung file đã dời (đó là bản đã nộp).

| Vị trí cũ | Vị trí mới | Ghi chú |
|---|---|---|
| `SELF_ASSESSMENT_REPORT.md` (PA#4, 91/100) | `docs/pa4/SELF_ASSESSMENT_REPORT.md` | Gốc nhận khung tự đánh giá PA#5. |
| `brief.md` (Prompt 1–30 của PA#4) | `docs/pa4/brief.md` | Các mục AI-LOG PA#4 ghi "Prompt N trong `brief.md`" giờ trỏ tới file này; không sửa các mục cũ (rubric PA#5 so AI-LOG với zip đã nộp). Prompt PA#5 ghi ở `docs/pa5/brief.md`. |
| `docs/pa5/SELF_ASSESSMENT_REPORT.md` (khung PA#5) | `SELF_ASSESSMENT_REPORT.md` | |

**Giữ nguyên ở gốc:** `BACKEND.md` — `tools/contract-check.mjs` đọc bảng "Demo accounts" ở `BACKEND.md` **tại gốc repo**, và đây vẫn là tài liệu chạy back end của bản build cuối (PA#6). `README.md`, `AGENTS.md`, `AI-LOG.md`, `HARNESS.md`, `checks/`.
