# Báo cáo tự đánh giá — GradStudio PA#3

**Cập nhật:** 01/12/2026. Báo cáo này thay bản nháp 27/11 đã ghi trạng thái trước tích hợp. Cấu trúc có một dòng cho mỗi 9 tiêu chí rubric, kèm minh chứng; nhóm cần điền điểm tự chấm theo template Classroom. **Không cần báo cáo kiểm thử riêng cho từng G.**

## Thông tin nhóm

- 23120184 — Nguyễn Anh Tuấn
- 23120330 — Lê Công Phúc
- 24120090 — Đặng Hồng Minh

## Đối chiếu tiêu chí và minh chứng

| # | Tiêu chí | Tối đa | Điểm nhóm tự chấm | Minh chứng hiện có | Ghi chú cần xem khi chốt điểm |
|---|---|---:|---|---|---|
| 1 | Toàn bộ luồng chính bằng React | 25 | Chưa chốt | Routes G1–G11 tại `client/src/App.jsx`; pages Home, Login, Studio, Booking, Test Payment, Staff, Superadmin; [integration E2E](docs/pa3/evidence/integration/INTEGRATION_TEST_REPORT.md), [mock-mode regression](docs/pa3/evidence/mock-modes/MOCK_MODE_TEST_REPORT.md). | Mock-mode report ghi 113 PASS, 0 FAIL, 1 BLOCKED do validator tự động; luồng sản phẩm và role được kiểm tra. |
| 2 | Routing, đăng nhập, state dùng chung | 10 | Chưa chốt | `client/src/auth/`, `client/src/App.jsx`, [G2 report](docs/pa3/evidence/g2/G2_TEST_REPORT.md), role guard matrix trong mock-mode report. | Dùng tài khoản demo và mock API; không phải dịch vụ đăng nhập production. |
| 3 | Dữ liệu API, loading/error/empty | 10 | Chưa chốt | `client/src/api/`, `client/src/hooks/useResource.js`, `client/src/components/AsyncStates.jsx`; G1/G3/G11 reports và mock-mode report. | Một số giới hạn mock được ghi ở `FRONTEND.md`; không trình bày mock như backend production. |
| 4 | Form và kiểm tra đầu vào | 10 | Chưa chốt | Form Login, Customer, Admin, Staff, Superadmin; [negative business report](docs/pa3/evidence/negative-business/NEGATIVE_BUSINESS_TEST_REPORT.md), G2/G3/G11 reports. | Luồng kiểm thử dùng tài khoản và dữ liệu giả lập. |
| 5 | Hợp đồng API và mock | 15 | Chưa chốt | `docs/api/`, `mock/server.mjs`, `mock/data/`, `tools/contract-check.mjs`; sau cleanup contract checker đạt **57/57 ví dụ, 24 endpoint, 0 FAIL**. | Xem cách chạy lại và giới hạn port trong [cleanup report](docs/pa3/REPOSITORY_CLEANUP_REPORT.md). |
| 6 | Responsive, semantic HTML và validator | 5 | Chưa chốt | [responsive report](docs/pa3/evidence/responsive/RESPONSIVE_TEST_REPORT.md), [W3C report](docs/pa3/evidence/w3c/W3C_VALIDATION_REPORT.md). Responsive supplement ghi 21 PASS; người dùng xác nhận thủ công 11/11 snapshot W3C PASS, 0 Errors. | Warnings/Info của lần kiểm W3C thủ công không được cung cấp. Automated Nu request bị HTTP 403; xem phân biệt rõ trong W3C report. |
| 7 | Brief và quy tắc phát triển | 10 | Chưa chốt | `brief.md`, root `AGENTS.md`, `docs/pa3/PhanCongPA3.md`, `docs/pa3/ThongNhatKyThuatPA3.md`. | `docs/pa2/` được giữ làm archive, có nhãn không dùng làm hướng dẫn PA#3. |
| 8 | AI-LOG.md | 10 | Chưa chốt | `AI-LOG.md` giữ log PA#2 ở đầu file và tiếp tục các tác vụ PA#3 dưới heading `## PA#3`, theo yêu cầu rubric. | Kiểm tra lần cuối trước khi nộp. |
| 9 | Lịch sử commit | 5 | Chưa chốt | `.git/` và lịch sử commit từ contract/mock/client đến các nhóm feature, integration và QA. | Không squash/rebase; tạo commit cleanup riêng trước khi đóng gói. |

**Tổng điểm nhóm tự chấm:** chưa chốt / 100. Nhóm cần điền điểm từng tiêu chí và tổng điểm theo template Classroom trước khi đặt tên ZIP.

## Kiểm thử và giới hạn đã ghi nhận

- Mock-mode regression: **113 PASS, 0 FAIL, 1 BLOCKED** trong lượt 114 case; ca BLOCKED là truy cập Nu Checker tự động từ môi trường test. Sau đó người dùng kiểm tra thủ công 11 snapshot mới và xác nhận **11/11 PASS, 0 HTML Errors**. Warnings/Info không được cung cấp.
- Negative business: **7/7 PASS**, seed JSON không thay đổi theo báo cáo.
- Responsive supplement: **21 PASS** theo báo cáo hiện có; các viewport `360×900`, `768×900`, `1280×900` có ảnh minh chứng.
- Luồng nhiều role và API contract: xem báo cáo tích hợp cùng các báo cáo G1/G2/G3/G9/G11.
- Chọn file qua hộp thoại hệ điều hành chưa được thao tác thủ công; input upload được kiểm tra qua Playwright/API và contract. Automated W3C POST vẫn có thể trả 403 dù manual Nu lần trước đã PASS.
- `FRONTEND.md` liệt kê các giới hạn mock còn biết, gồm token khi restart, phạm vi mode `empty`, và việc request đặt lịch chưa ghi thành message trong conversation.

## Những phần chưa làm trọn vẹn

- Gửi Nu HTML Checker tự động bị HTTP 403; sau đó người dùng xác nhận thủ công 11/11 snapshot đạt, 0 HTML Errors. Warnings/Info của lần kiểm thủ công không được cung cấp.
- Hộp thoại chọn file gốc của hệ điều hành chưa được mở thủ công; luồng và guard upload đã được kiểm tra bằng Playwright, API và contract.
- Nhóm chưa chốt điểm tự chấm và tổng điểm; cần điền vào file này trước khi đóng gói.

## Lịch sử và đóng gói

Lịch sử Git được giữ nguyên. Chỉ tạo ZIP sau khi commit các cập nhật tài liệu/cleanup, build lại `client/dist/`, xác nhận `.git/` được bao gồm và loại `node_modules/`. Điểm tự chấm và tổng hiện chưa được nhóm chốt; không tự điền thay nhóm.
