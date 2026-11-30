# Responsive Test Report — GradStudio PA#3

**Ngày:** 30/11/2026  
**Trình duyệt:** Google Chrome 158.0.8127.37, headless qua Playwright  
**Mock:** mode normal, server tạm; không gọi cổng thanh toán thật.  
**Viewport:** 360×900 (touch), 768×900 (touch), 1280×900 (desktop).  
**Lệnh chạy lại:** từ thư mục client, chạy npm run test:responsive-supplement.

## Phạm vi

- LoginPage và TestPaymentPage được kiểm tra mới tại cả ba viewport: horizontal overflow, form/panel và controls nằm ngang trong viewport, keyboard focus/tab, touch ở 360px/768px.
- HomePage, BookingPage, StudioPage, StaffPage, SuperadminPage đã có responsive PASS trong [mock-mode regression](../mock-modes/MOCK_MODE_TEST_REPORT.md). Theo yêu cầu, lần này chỉ chụp thêm ảnh ở ba viewport; không chạy lại responsive assertions cho năm trang đó.
- Toàn trang được chụp full-page để các form chính xuất hiện trong bằng chứng: Customer chat/booking, Studio chat/booking/schedule/booking manager, Staff job/update/upload, Superadmin tạo Admin/cài đặt.
- Source hiện không khai báo thẻ dialog, role dialog hoặc aria-modal; không có modal/dialog để đo giới hạn kích thước.

## Kết quả theo route và viewport

| Trang | Route | Viewport | Kết quả | Ghi chú | Ảnh |
|---|---|---:|---|---|---|
| LoginPage | /login | 360×900 | **PASS** | Form nằm trong viewport; không overflow; keyboard Tab/focus ring hoạt động; touch hoạt động. | [ảnh](./login-360.png) |
| HomePage | / | 360×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./home-360.png) |
| BookingPage | /bookings/GS-1024 | 360×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./booking-360.png) |
| TestPaymentPage | /payments/test/GS-1024 | 360×900 | **PASS** | Payment panel và controls nằm trong viewport; không overflow; keyboard điều hướng được; touch kích hoạt nút (response mock 409, không đổi dữ liệu). | [ảnh](./test-payment-360.png) |
| StudioPage | /studio | 360×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./studio-360.png) |
| StaffPage | /staff | 360×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./staff-360.png) |
| SuperadminPage | /superadmin | 360×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./superadmin-360.png) |
| LoginPage | /login | 768×900 | **PASS** | Form nằm trong viewport; không overflow; keyboard Tab/focus ring hoạt động; touch hoạt động. | [ảnh](./login-768.png) |
| HomePage | / | 768×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./home-768.png) |
| BookingPage | /bookings/GS-1024 | 768×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./booking-768.png) |
| TestPaymentPage | /payments/test/GS-1024 | 768×900 | **PASS** | Payment panel và controls nằm trong viewport; không overflow; keyboard điều hướng được; touch kích hoạt nút (response mock 409, không đổi dữ liệu). | [ảnh](./test-payment-768.png) |
| StudioPage | /studio | 768×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./studio-768.png) |
| StaffPage | /staff | 768×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./staff-768.png) |
| SuperadminPage | /superadmin | 768×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./superadmin-768.png) |
| LoginPage | /login | 1280×900 | **PASS** | Form nằm trong viewport; không overflow; keyboard Tab/focus ring hoạt động; touch không áp dụng ở viewport desktop. | [ảnh](./login-1280.png) |
| HomePage | / | 1280×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./home-1280.png) |
| BookingPage | /bookings/GS-1024 | 1280×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./booking-1280.png) |
| TestPaymentPage | /payments/test/GS-1024 | 1280×900 | **PASS** | Payment panel và controls nằm trong viewport; không overflow; keyboard điều hướng được; touch không áp dụng ở viewport desktop. | [ảnh](./test-payment-1280.png) |
| StudioPage | /studio | 1280×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./studio-1280.png) |
| StaffPage | /staff | 1280×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./staff-1280.png) |
| SuperadminPage | /superadmin | 1280×900 | **PASS** | Chỉ bổ sung ảnh; responsive assertions đã PASS trong mock-mode regression trước đó và không chạy lại. | [ảnh](./superadmin-1280.png) |

## Form, keyboard, touch và desktop

- **Login form:** Email → Mật khẩu → Đăng nhập theo thứ tự Tab; focus ring bàn phím thấy được; tap ô Email và gửi form trống bằng touch được; lỗi validation vẫn nằm trong form.
- **TestPaymentPage:** nút xác nhận và link quay lại theo thứ tự bàn phím; touch trên nút gửi request và nhận lỗi thử nghiệm 409. Request bị chặn/giả lập trong trình duyệt, không làm thay đổi dữ liệu mock.
- **Các form còn lại:** ảnh full-page được bổ sung. Kết quả responsive tương ứng tiếp tục tham chiếu lần chạy trước, không chạy lại assertion.
- **Desktop 1280px:** ảnh được chụp ở cùng viewport desktop để đối chiếu. CSS chỉ bổ sung bố cục header cho tablet 768–900px; quy tắc desktop 1280px không đổi.

## Tổng kết

- PASS: 21; FAIL: 0.
- Không phát hiện overflow ngang hoặc controls nằm ngoài viewport ở các trang kiểm tra mới.
- Không thay đổi business logic. CSS thay đổi duy nhất là bố cục header 768–900px để tên tài khoản không bị ép xuống từng từ; desktop 1280px giữ nguyên.
