# G9 Preview Gallery, 70% Remaining Payment & Final Photo Receipt — E2E Verification Report

## A. Environment

- **Ngày kiểm thử:** 30/11/2026.
- **Người thực hiện:** Lê Công Phúc — `23120330`.
- **OS:** Windows.
- **Browser:** Chromium Headless (Playwright).
- **Frontend:** Vite dev server (`http://localhost:5191`) với proxy `/api` và `/uploads` tới Mock Server (`http://localhost:3001`).
- **Mock modes đã kiểm tra:** `normal`, `slow`, `error`, `empty`.
- **Ranh giới file tích hợp:** Trong lúc chạy kiểm thử E2E trên trình duyệt, `client/src/App.jsx` được gắn tạm các route `/studio`, `/bookings/:id`, `/payments/test/:id`, `/staff` và đã được khôi phục nguyên trạng (`git checkout -- client/src/App.jsx`) ngay sau khi hoàn tất kiểm thử theo đúng ranh giới file trong `docs/pa3/PhanCongPA3.md`.

---

## B. Test Cases

| Test Case | Mô tả | Expected | Actual | Status | Screenshot |
|---|---|---|---|---|---|
| TC-G9-01 | Trước khi cọc 30% (`Chờ cọc 30%`) | Khóa nút *Thanh toán 70% còn lại* và *Nhận ảnh hoàn thiện*; hiển thị lý do chờ xác nhận cọc 30%. | Cả hai nút đều `disabled = true`. | PASS | — |
| TC-G9-02 | Điều kiện tiên quyết G7 (Cọc 30%) | Xác nhận cọc thành công qua `/payments/test/GS-1024` chuyển booking sang `Đã đặt lịch`, `Đã cọc 30%`. | Booking cập nhật sang `Đã đặt lịch` và kích hoạt `reminders`. | PASS | — |
| TC-G9-03 | Đồng bộ ảnh Staff upload (G8 → G9) | Staff Tuấn upload ảnh PNG mới ở `/staff`; ảnh mới (`photo-2`) xuất hiện và tải được trong thư viện G9 của khách hàng. | Ảnh `photo-1` và `photo-2` (`Ảnh hậu trường 02`) đều hiển thị với `naturalWidth > 0`. | PASS | — |
| TC-G9-04 | Validation khi chọn `0` ảnh | Bấm *Thanh toán 70% còn lại* khi chưa chọn ảnh thì hiển thị lỗi và không gọi cổng thanh toán. | Hiển thị thông báo *"Vui lòng chọn ít nhất 1 ảnh preview..."*, giữ nguyên trang booking. | PASS | — |
| TC-G9-05 | Giới hạn chọn tối đa `maxEditedPhotos` (`30` ảnh) | Khi thư viện có 32 ảnh và chọn đủ `30` ảnh, các ảnh còn lại bị khóa (`disabled`) và hiển thị thông báo đạt giới hạn; *Bỏ chọn tất cả* đặt lại về `0 / 30`. | Checkbox ảnh thứ 31 bị khóa khi đạt `30 / 30`; bấm *Bỏ chọn tất cả* mở khóa lại bình thường. | PASS | [01-g9-max-30-cap-1280.png](01-g9-max-30-cap-1280.png) |
| TC-G9-06 | Thanh toán 70% còn lại kịch bản `failure` | Gửi `selectedPhotoIds` (`2` ảnh) qua `POST /api/bookings/GS-1024/payments/remaining`, xác nhận `failure` trên Test Gateway; giữ `Đã cọc 30%`, `1.260.000đ` và danh sách ảnh đã chọn. | Quay về `/bookings/GS-1024` hiển thị banner lỗi, giữ nguyên `Đã cọc 30%`, `1.260.000đ` và `2 / 30` ảnh đang chọn. | PASS | [02-g9-remaining-failure-1280.png](02-g9-remaining-failure-1280.png) |
| TC-G9-07 | Thanh toán 70% còn lại kịch bản `success` (chưa có `finalFileLink`) | Xác nhận `success` cập nhật `Đã thanh toán đủ`, `remaining = 0đ`; nút *Nhận ảnh hoàn thiện* vẫn khóa vì chưa có `finalFileLink`. | Giao dịch xác nhận thành công; bảng checklist hiển thị `Đã đạt` thanh toán và `Chờ Admin cập nhật` link; nút Nhận ảnh vẫn `disabled`. | PASS | [03-g9-test-payment-remaining-success-1280.png](03-g9-test-payment-remaining-success-1280.png), [04-g9-paid-waiting-link-1280.png](04-g9-paid-waiting-link-1280.png) |
| TC-G9-08 | API `POST /api/bookings/GS-1024/receive` trước khi có `finalFileLink` | Trả về HTTP `409 Conflict`. | Trả đúng HTTP `409` với thông báo chưa đủ điều kiện nhận ảnh. | PASS | — |
| TC-G9-09 | Admin cập nhật `finalFileLink` (G10) → Customer *Nhận ảnh hoàn thiện* | Admin Thảo lưu `https://example.test/GS-1024`; Khách Linh bấm *Nhận ảnh hoàn thiện* thành công, mở được link file và đồng bộ `Hoàn thành` cho cả booking lẫn hội thoại `conv-linh`. | Booking và `conv-linh` đều chuyển `Hoàn thành`; hiển thị nút *Mở link file ảnh hoàn thiện* trỏ tới `https://example.test/GS-1024`. | PASS | [05-g9-received-complete-1280.png](05-g9-received-complete-1280.png) |
| TC-G9-10 | Responsive `360px`, `768px`, `1280px` & console errors | Không tràn ngang, đúng `1` `<h1>`, `100%` control có label, vùng bấm tại `360px` cao `>= 44px`, `0` lỗi console/pageerror. | Cả 3 viewport đạt `horizontalOverflow: false`, `h1Count: 1`, `unlabeledControls: []`, `undersizedControls: []`, `0` lỗi console/pageerror. | PASS | [06-g9-mobile-360.png](06-g9-mobile-360.png) |
| TC-G9-11 | Các chế độ mock `slow`, `error`, `empty` | Hiển thị đúng `LoadingState`, `ErrorState` (HTTP 500) và `EmptyState` (booking không tồn tại). | Hiển thị đúng đủ 3 trạng thái trên `/bookings/GS-1024` và `/bookings/GS-9999`. | PASS | [07-g9-slow-loading-1280.png](07-g9-slow-loading-1280.png), [08-g9-error-state-1280.png](08-g9-error-state-1280.png), [09-g9-empty-notfound-1280.png](09-g9-empty-notfound-1280.png) |

---

## C. Summary & Build Checks

- **Tổng số test case:** 11 (`11 PASS`, `0 FAIL`).
- **API đã xác minh:** `GET /api/bookings/:id`, `POST /api/bookings/:id/deposit/payment`, `POST /api/bookings/:id/photos/preview`, `POST /api/bookings/:id/payments/remaining`, `POST /api/bookings/:id/payments/confirm`, `PATCH /api/bookings/:id`, `POST /api/bookings/:id/receive`, `GET /api/conversations`.
- **`npm run lint` (`oxlint`):** `Found 0 warnings and 0 errors` (35 files).
- **`npm run build` (`vite build`):** Thành công (`client/dist/`).
- **`node tools/contract-check.mjs`:** `PASS 100% - 0 FAIL (57 examples, 24 endpoints)`.
