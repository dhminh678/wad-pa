# Báo cáo tự đánh giá — GradStudio PA#3

> **BÁO CÁO LƯU TRỮ PA#3.** Dời từ thư mục gốc ngày 10/12/2026. Báo cáo tự đánh giá PA#4 là [`SELF_ASSESSMENT_REPORT.md`](../../SELF_ASSESSMENT_REPORT.md) ở gốc.

**Cập nhật:** 01/12/2026

**Tổng điểm tự đánh giá đề xuất: 95/100**

Đây là điểm đề xuất của nhóm dựa trên rubric PA#3, source code, Git history và các minh chứng kiểm thử hiện có. Điểm chính thức do giảng viên quyết định.

## 1. Thông tin nhóm

- 23120184 — Nguyễn Anh Tuấn
- 23120330 — Lê Công Phúc
- 24120090 — Đặng Hồng Minh

## 2. Đối chiếu 9 tiêu chí và minh chứng

| # | Tiêu chí | Tối đa | Điểm đề xuất | Minh chứng và căn cứ đánh giá |
|---|---|---:|---:|---|
| 1 | Toàn bộ luồng chính bằng React | 25 | **25** | Các route G1–G11 trong `client/src/App.jsx`; các page Home, Login, Studio, Booking, Test Payment, Staff, Superadmin. Báo cáo Integration E2E, Mock Mode Regression và Negative Business. Luồng chính được kiểm thử xuyên Customer, Admin, Staff trên dữ liệu GS-1024. Có kiểm thử thanh toán thành công và thất bại. Regression đạt 113 PASS, 0 FAIL; Negative Business đạt 7/7 PASS. Kịch bản E2E chính bao phủ trình tự nghiệp vụ liên vai trò theo rubric; rubric không yêu cầu nhiều kịch bản E2E độc lập. |
| 2 | Routing, đăng nhập và shared state | 10 | **9** | `client/src/auth/`, `client/src/App.jsx`, G2 Report: 12/12 PASS; 5 tài khoản demo, role guards, refresh, logout và token revocation. Các route được kiểm tra trực tiếp. Nhóm tiếp tục xác nhận thao tác Browser Back để hoàn thiện điều kiện nghiệm thu điều hướng. |
| 3 | Dữ liệu API: loading, error, empty | 10 | **9** | `client/src/api/`, `client/src/hooks/useResource.js`, `client/src/components/AsyncStates.jsx`, G1/G3/G11 và `MOCK_MODE_TEST_REPORT.md`. Cả bốn mock modes có minh chứng; Loading, Error, Retry và Empty State được kiểm tra. Nhóm giữ lại 1 điểm dự phòng cho việc đối chiếu chi tiết request log ở từng data screen, đặc biệt yêu cầu không gửi request lặp trong Slow mode. |
| 4 | Forms | 10 | **10** | Các form Login, Customer, Admin, Staff, Superadmin; `useSubmitForm.js`, `previewFile.js`; G2/G3/G11 và `NEGATIVE_BUSINESS_TEST_REPORT.md`. Có minh chứng validation, field errors, chống double submit, kiểm tra loại/kích thước file trước khi upload và các business guards. Việc kiểm thử tập trung vào các quy tắc và hành vi được rubric yêu cầu, không xem việc thiếu kiểm thử mọi tổ hợp dữ liệu là một lỗi độc lập. |
| 5 | Contract và Mock | 15 | **14** | `docs/api/`, `mock/server.mjs`, `mock/data/`, `tools/contract-check.mjs`. Contract Checker đạt 57/57 ví dụ, 24 endpoint, 0 FAIL. Các commit chính: `b91fdab` (contract), `b326226` (mock), `7057244` (React G1/G2). Giữ 1 điểm dự phòng cho việc rà soát đầy đủ mọi cập nhật contract/mock sau các commit đầu tiên và đối chiếu lịch sử `## Changes`. |
| 6 | Responsive, semantic HTML và validation | 5 | **5** | `RESPONSIVE_TEST_REPORT.md`: 21 PASS tại 360px, 768px và 1280px. `W3C_VALIDATION_REPORT.md`: người dùng kiểm tra thủ công 11/11 HTML snapshot, đạt 0 HTML Errors. Các kết quả W3C tự động bị 403/502 được ghi nhận riêng, không thay thế kết quả kiểm tra thủ công. |
| 7 | Brief và Rules file | 10 | **9** | `brief.md`, root `AGENTS.md`, `docs/pa3/PhanCongPA3.md`, `docs/pa3/ThongNhatKyThuatPA3.md`. Brief ghi yêu cầu PA#3; AGENTS ghi stack React, contract-first, API scope, responsive/accessibility và quy tắc kiểm thử. Cần bổ sung hoặc xác nhận rõ quy tắc không thêm dependency mới nếu chưa hỏi trước. |
| 8 | AI-LOG.md | 10 | **10** | `AI-LOG.md` giữ lịch sử PA#2 phía trên heading `## PA#3`. Các task PA#3 được ghi nhận theo công cụ, yêu cầu, thay đổi và kết quả kiểm tra. Các lần phát hiện/sửa lỗi được gắn với kiểm tra tương ứng và phản hồi của người dùng. |
| 9 | Commit history | 5 | **4** | Git history giữ các mốc contract, mock, React core và các nhóm feature/test/docs. Các commit tham chiếu gồm `b91fdab`, `b326226`, `7057244` và các commit riêng theo nhóm chức năng. Giữ 1 điểm dự phòng do chưa chứng minh được commit riêng trước mọi lần giao task cho assistant theo yêu cầu chặt của rubric. |
| | **Tổng cộng** | **100** | **95** | |

## 3. Kiểm thử và minh chứng

### 3.1. Regression Testing

- Tổng: 114 test cases.
- PASS: 113.
- FAIL: 0.
- BLOCKED: 1 — W3C online automation bị chặn bởi HTTP 403/502.

### 3.2. Contract Checker

- 57/57 examples PASS.
- 24 endpoints.
- 0 FAIL.

### 3.3. Negative Business Testing

- 7/7 PASS.
- Kiểm tra thanh toán cọc thất bại.
- Thanh toán phần còn lại thất bại.
- Điều kiện Customer nhận ảnh hoàn thiện.
- Lifecycle upload preview.
- Điều kiện Admin cập nhật finalFileLink.
- Seed JSON không thay đổi sau kiểm thử.

### 3.4. Responsive Testing

- 21 PASS.
- 360 × 900.
- 768 × 900.
- 1280 × 900.

### 3.5. W3C HTML Validation

- 11 HTML snapshots được kiểm tra thủ công.
- 11/11 PASS.
- 0 HTML Errors.
- Warnings/Info của lần kiểm tra thủ công không được cung cấp.
- Automated W3C POST từng bị HTTP 403 và được giữ trạng thái BLOCKED trong báo cáo automation.

### 3.6. Production và kỹ thuật

- `npm run lint`: PASS về exit code, còn 1 warning biến chưa sử dụng trong test runner.
- `npm run build`: PASS.
- `node --check mock/server.mjs`: PASS.
- Contract Checker: PASS.
- Git diff checks: PASS.

## 4. Những phần chưa hoàn thiện hoặc còn giới hạn

1. Chưa có bằng chứng riêng cho thao tác Browser Back trong tất cả các luồng điều hướng.
2. Cần đối chiếu request log từng data screen để xác nhận không có request lặp khi chờ ở Slow mode.
3. Cần rà soát toàn bộ các cập nhật contract/mock trong Git history và các mục `## Changes`.
4. Quy tắc hỏi trước khi thêm dependency mới cần được ghi rõ trong root `AGENTS.md` nếu chưa có.
5. Chưa chứng minh được commit riêng trước mọi lần giao task cho assistant.
6. W3C online automation bị giới hạn truy cập; kết quả kiểm tra thủ công 11 snapshot được ghi nhận riêng.
7. Native operating-system file picker chưa được thao tác thủ công; luồng upload và các guard được kiểm tra bằng Playwright/API/contract.

## 5. Kết luận

Nhóm đã hoàn thành phần lớn các chức năng chính G1–G11, tích hợp các vai trò Customer, Admin, Staff và Superadmin, đồng thời có minh chứng cho Regression Testing, API Contract, Negative Business, Responsive và W3C HTML Validation.

Điểm tự đánh giá đề xuất là **95/100**, căn cứ trên các minh chứng hiện có và các giới hạn được ghi nhận trung thực.

Điểm cuối cùng sẽ được nhóm thống nhất sau khi hoàn thành việc đối chiếu Git history, browser Back, request log và cập nhật project rules.