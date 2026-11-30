# Negative Business Testing — GradStudio PA#3

**Ngày:** 30/11/2026<br>
**Mock mode:** `normal` cho cả bảy ca.<br>
**Runner:** Playwright 1.65.x + Chrome headless.<br>
**Lệnh chạy lại:** từ `client/`, chạy `npm run test:negative-business`.<br>
**Cách cô lập:** mỗi ca copy `mock/` vào một thư mục tạm của hệ điều hành, chỉ sửa fixture copy, mở mock server/Vite riêng rồi dừng và xóa bản sao sau ca.<br>
**Bảo toàn seed:** **PASS** — SHA-256 các file JSON seed trước/sau trùng nhau.

## Kết quả

| Test ID | Scenario | Expected | Actual | API Status | UI Status | Result | Evidence |
|---|---|---|---|---|---|---|---|
| NEG-01 | Đặt cọc thất bại, giữ nguyên booking và cho phép thử lại | Cọc thất bại không xác nhận giữ lịch, không đổi trạng thái thanh toán; có thể thử lại. | Booking giữ nguyên trước/sau; test gateway báo thất bại; retry mở session. | start 200; confirm 200 failure; retry 200; booking giữ nguyên | PASS: cảnh báo thất bại và thử lại hiển thị/hoạt động | **PASS** | [01-deposit-failure.png](./screenshots/01-deposit-failure.png)<br>[neg-01.json](./api/neg-01.json) |
| NEG-02 | Thanh toán 70% thất bại, chưa hoàn tất thanh toán và cho phép thử lại | Thanh toán 70% thất bại không đặt remaining về 0/đủ tiền; Customer không thể nhận ảnh; có thể thử lại. | Booking còn Đã đặt lịch/Đã cọc 30%, remaining 1.260.000đ; receive 409; chỉ selectedPhotoIds được lưu lúc khởi tạo. | start 200; confirm 200 failure; receive 409; số dư 1.260.000đ còn nguyên; retry 200 | PASS: hiện lỗi giao dịch, khóa nhận ảnh và cho thử lại | **PASS** | [02-remaining-failure.png](./screenshots/02-remaining-failure.png)<br>[neg-02.json](./api/neg-02.json) |
| NEG-03A | Không nhận ảnh khi chưa thanh toán đủ dù đã có link cuối | API từ chối khi chưa đủ tiền; booking/conversation không hoàn tất; UI khóa nhận ảnh. | HTTP 409; booking và conversation giữ nguyên; nút nhận ảnh disabled. | POST receive 409; booking/hội thoại không đổi | PASS: nút nhận ảnh disabled do còn thiếu thanh toán | **PASS** | [03a-receive-payment-incomplete.png](./screenshots/03a-receive-payment-incomplete.png)<br>[neg-03a.json](./api/neg-03a.json) |
| NEG-03B | Không nhận ảnh khi đã thanh toán đủ nhưng chưa có link cuối | API từ chối khi chưa có finalFileLink; booking/conversation không hoàn tất; UI khóa nhận ảnh. | HTTP 409; booking và conversation giữ nguyên; nút nhận ảnh disabled. | POST receive 409; booking/hội thoại không đổi | PASS: nút nhận ảnh disabled vì chưa có link | **PASS** | [03b-receive-link-missing.png](./screenshots/03b-receive-link-missing.png)<br>[neg-03b.json](./api/neg-03b.json) |
| NEG-04A | Không upload preview cho booking đã hủy | Upload bị từ chối; không thêm ảnh/đổi trạng thái; booking hủy không có form upload. | HTTP 409; booking giữ nguyên; danh sách Staff không render job/form cho booking hủy. | POST upload multipart 409; booking không đổi | PASS: job/form upload không được hiển thị cho booking hủy | **PASS** | [04a-cancelled-upload-hidden.png](./screenshots/04a-cancelled-upload-hidden.png)<br>[neg-04a.json](./api/neg-04a.json) |
| NEG-04B | Không upload preview cho booking đã hoàn tất | Upload bị từ chối; không thêm ảnh/đổi trạng thái; UI báo lỗi server. | HTTP 409 từ UI và API; booking giữ nguyên; giao diện báo từ chối upload. | POST upload từ UI và API 409; booking không đổi | PASS: form hiển thị lỗi từ server, không thêm ảnh | **PASS** | [04b-completed-upload-rejected.png](./screenshots/04b-completed-upload-rejected.png)<br>[neg-04b.json](./api/neg-04b.json) |
| NEG-05 | Admin không lưu link cuối trước khi thanh toán đủ | Admin không lưu link khi chưa trả đủ; UI ẩn form và API từ chối. | HTTP 409; finalFileLink vẫn rỗng; booking giữ nguyên. | PATCH finalFileLink 409; link không được ghi | PASS: không hiện form link và có hướng dẫn chờ thanh toán đủ | **PASS** | [05-final-link-blocked-before-payment.png](./screenshots/05-final-link-blocked-before-payment.png)<br>[neg-05.json](./api/neg-05.json) |

## Diễn giải

- NEG-01/02: kết quả giao dịch failure trả HTTP 200 theo contract nhưng không hoàn tất thanh toán; thử mở phiên thanh toán retry thành công.
- NEG-03A/03B: `POST /receive` trả HTTP 409; booking và conversation giữ nguyên. UI khóa nút nhận ảnh khi thiếu thanh toán đủ hoặc thiếu link cuối.
- NEG-04A: booking đã hủy bị lọc khỏi danh sách việc nên UI không render form upload; API multipart trả HTTP 409. Đây là trạng thái UI guard, không phải thông báo lỗi trong form không tồn tại.
- NEG-04B: booking hoàn tất vẫn có thể xuất hiện trong lịch sử job, nhưng UI upload và API trả HTTP 409; không thêm ảnh.
- NEG-05: UI giấu form Admin trước khi thanh toán đủ; API PATCH link trả HTTP 409 và link còn rỗng.

## Tổng kết

- PASS: 7/7; FAIL: 0/7; BLOCKED: 0/7.
- Seed gốc: không thay đổi.
- Các guard negative đã kiểm tra qua API và giao diện ở các ca áp dụng.
- Không sửa business logic hoặc dữ liệu seed.
