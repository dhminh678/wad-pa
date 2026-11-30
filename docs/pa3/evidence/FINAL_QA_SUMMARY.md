# Final QA Summary — GradStudio PA#3

**Ngày:** 30/11/2026<br>
**Phạm vi:** negative business tests và Nu HTML Checker validation.<br>
**Kết luận:** negative tests đạt; người dùng đã kiểm tra thủ công lại và xác nhận cả 11 snapshot HTML đều PASS.

## Kết quả

| Hạng mục | Kết quả |
|---|---|
| Negative business tests | **7 PASS, 0 FAIL, 0 BLOCKED** |
| Backend business guards | Các thao tác sai điều kiện nhận đúng 409; payment failure không hoàn tất thanh toán; dữ liệu booking/conversation không bị đổi trái phép. |
| UI guards | Nút nhận ảnh bị khóa; form final link bị ẩn trước khi đủ tiền; upload trên booking hoàn tất hiển thị lỗi server. Booking đã hủy không còn job/form Staff nên được xác minh bằng API trực tiếp. |
| Seed data | SHA-256 các JSON seed trước/sau trùng nhau. Mỗi ca dùng bản sao mock tạm riêng. |
| W3C Nu HTML Checker | **11/11 PASS, 0 Errors**, theo xác nhận kiểm tra thủ công của người dùng trên 11 snapshot đã sửa. |
| Warnings / Info | Số lượng không được cung cấp; không ghi giả thành 0. |
| Automated Nu POST | Vẫn bị HTTP 403 và trang upload tự động hiện Cloudflare challenge; kết quả manual của người dùng đã xác nhận toàn bộ 11 file. |
| Lỗi do người dùng kiểm tra thủ công trên snapshot cũ | **12 lỗi cũ:** thiếu doctype ở cả 11 file và thêm lỗi `aria-label` trên div ở file 08. Đã sửa capture/semantics; người dùng xác nhận 11 snapshot cập nhật đều PASS, 0 Errors. |
| `npm run build` | **PASS** — Vite build thành công. |
| `npm run lint` | Exit code 0; còn một warning cũ trong `client/tests/mock-mode-regression.mjs:827` (`resultFor` không dùng). |
| Superadmin semantic smoke | **PASS** — Playwright tìm thấy nhóm “Tài khoản đang đăng nhập” với `role="group"` sau khi đăng nhập Superadmin. |
| Regression 30/11 | Chạy lại sau cleanup: **113 PASS, 0 FAIL, 1 BLOCKED / 114 case**. Ca BLOCKED là probe Nu tự động; người dùng xác nhận riêng 11 snapshot mới đạt 11/11 PASS thủ công. |

## Negative tests

Chi tiết và bằng chứng nằm trong [NEGATIVE_BUSINESS_TEST_REPORT.md](./negative-business/NEGATIVE_BUSINESS_TEST_REPORT.md). Có 7 kịch bản: đặt cọc thất bại; thanh toán 70% thất bại; hai điều kiện từ chối nhận ảnh; upload khi booking hủy; upload khi booking hoàn tất; và lưu final link trước khi thanh toán đủ.

Các API xác nhận hành vi theo contract: payment start/confirm failure trả HTTP 200 nhưng giữ trạng thái chưa thanh toán; retry trả 200; nhận ảnh thiếu điều kiện trả 409; upload booking hủy/hoàn tất trả 409; cập nhật final link trước khi trả đủ trả 409. Test 4A không thể gửi thao tác qua UI vì booking hủy bị loại khỏi danh sách công việc Staff; API multipart được gọi trực tiếp và từ chối đúng.

## W3C

Chi tiết ở [W3C_VALIDATION_REPORT.md](./w3c/W3C_VALIDATION_REPORT.md). Đã lưu 11 HTML render cho 8 route/role và ba trạng thái Home Customer Loading/Error/Empty. Snapshot mới đều có `<!DOCTYPE html>`; thẻ nhận diện tài khoản Superadmin được gắn `role="group"`. Người dùng xác nhận upload thủ công cả 11 file mới lên Nu và tất cả PASS, 0 Errors. Chỉ lần POST automation/UI fallback từ môi trường này bị HTTP 403/security challenge.

Nu automation vẫn bị chặn, nhưng người dùng đã upload thủ công các snapshot mới và xác nhận 11/11 PASS, 0 Errors. Không cần chụp thêm ảnh theo yêu cầu. Warnings/Info không được cung cấp nên để trống.

## File thay đổi trong lượt QA

- `client/package.json` — thêm lệnh `test:negative-business` và `test:w3c-validation`.
- `client/tests/negative-business.mjs` — runner Playwright với fixtures tạm riêng cho từng ca.
- `client/tests/w3c-validation.mjs` — build-preview DOM capture, lưu snapshots, POST validator và ghi nhận rõ nếu endpoint tự động bị chặn.
- `docs/pa3/evidence/negative-business/` — báo cáo, screenshots và API/state evidence.
- `client/src/pages/SuperadminPage.jsx` — thêm semantics `role="group"` để tên accessible hợp lệ.
- `docs/pa3/evidence/w3c/` — báo cáo, 11 HTML snapshots/screenshots đã sửa doctype, metadata, phản hồi HTTP/challenge và ảnh lỗi do người dùng cung cấp.
- `docs/pa3/evidence/FINAL_QA_SUMMARY.md` — tổng kết mới; báo cáo hồi quy gốc và evidence cũ không bị ghi đè.

Không sửa business logic, mock server, contract hoặc seed trong lượt final QA/cleanup. Lint, build, cú pháp mock/test runners, contract 57/57 và negative-business 7/7 đều được kiểm tra sau cleanup. Người dùng xác nhận manual W3C cho 11 snapshot. Automated Nu transport vẫn bị HTTP 403.
