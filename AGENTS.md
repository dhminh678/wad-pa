# GradStudio PA#3 — Quy tắc phát triển hiện hành

Áp dụng cho repository PA#3. Tài liệu trong `docs/pa2/` là hồ sơ lưu trữ của mốc PA#2; khi có khác biệt về cách chạy hoặc kiến trúc, dùng file này và `docs/pa3/PhanCongPA3.md` / `docs/pa3/ThongNhatKyThuatPA3.md`.

## Kiến trúc và phạm vi

- Ứng dụng PA#3 chạy từ `client/` bằng React, Vite và React Router. Entry point là `client/index.html`; các trang PA#2 `index.html`, `studio.html`, `booking.html` ở root chỉ là prototype tham chiếu.
- API mock và dữ liệu mẫu nằm trong `mock/server.mjs` và `mock/data/`. Hợp đồng là các file trong `docs/api/`; công cụ kiểm tra là `tools/contract-check.mjs`.
- Giữ các luồng, trạng thái, role và giao diện đã thống nhất. Không đổi business logic G1–G11 nếu task không yêu cầu.
- Không thêm role switcher, thao tác demo gây hiểu nhầm, giao dịch thật, hay phụ thuộc/backend mới ngoài phạm vi đã thống nhất.
- Ảnh giao diện PA#3 dùng từ `client/public/assets/images/`. Không xóa hoặc thay ảnh nếu còn được React hay các prototype tham chiếu.

## Quy ước API và mock

- Contract-first: thay đổi schema/endpoint thì cập nhật và commit `docs/api/` trước, cập nhật mock tiếp theo, rồi mới sửa frontend gọi API.
- React gọi API bằng đường dẫn tương đối `/api/...`; không hardcode host/cổng mock trong source UI.
- Mock dùng Node.js built-in modules, hỗ trợ `normal`, `slow`, `error`, `empty` qua `MOCK_MODE`; giữ nguyên dữ liệu seed trừ khi task yêu cầu thay đổi.
- Booking chỉ được coi là đã đặt sau khi cọc xác nhận thành công và server kiểm tra tài nguyên.

## Chất lượng và tài liệu

- Giữ loading, error/retry, empty, validation, keyboard/focus và responsive behavior hiện có.
- Không tắt lint rule, thêm suppression, hoặc làm yếu test để đạt PASS.
- Chạy đúng các kiểm tra mà task hoặc `docs/pa3/PhanCongPA3.md` yêu cầu; báo chính xác kết quả và mọi giới hạn chưa kiểm chứng.
- Không xóa file vì tên có PA#2. Trước khi xóa, rà import, tài liệu, asset, rubric và vai trò làm bằng chứng kế thừa; ghi danh sách ứng viên trong `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` trước.
- Giữ `.git/`, history, hợp đồng, mock, test và evidence. Ghi prompt thật vào `brief.md`, kết quả/thay đổi vào `AI-LOG.md`.
- Tạo commit theo phần việc cụ thể và đúng Git identity của người thực hiện. Không squash/rebase làm sai thứ tự contract → mock → client.
