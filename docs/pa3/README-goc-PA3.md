# GradStudio — PA#3 React Front End

> **LƯU TRỮ PA#3.** Đây là `README.md` ở gốc repository trong PA#3, dời vào đây ngày 10/12/2026. Các lệnh bên dưới chạy từ thư mục gốc repository. README hiện hành (PA#4, back end Express) là [`../../README.md`](../../README.md).

> **Trạng thái:** Bản PA#3 đã tích hợp các route G1–G11. Báo cáo mock-mode ghi nhận 113 PASS, 0 FAIL và 1 BLOCKED do dịch vụ W3C tự động bị chặn; kiểm tra W3C thủ công sau đó xác nhận 11/11 snapshot PASS, 0 Errors. Negative business đạt 7/7 và responsive supplement đạt 21 PASS. Xem [báo cáo QA](evidence/FINAL_QA_SUMMARY.md) và [báo cáo dọn repository](REPOSITORY_CLEANUP_REPORT.md) để biết kiểm tra sau cleanup.

PA#3 xây dựng luồng chính GradStudio cho Visitor/Customer, Admin, Staff và Superadmin. Frontend nằm trong `client/`, dùng React + Vite, React Router và CSS thuần. API mock dùng Node.js built-in modules và dữ liệu trong `mock/`; hợp đồng API nằm trong `docs/api/`.

Tài liệu PA#2 đã được chuyển vào `docs/pa2/`. Các file HTML tĩnh ở thư mục gốc là prototype PA#2; điểm chạy ứng dụng PA#3 là `client/`, không phải `index.html` ở thư mục gốc.

## Yêu cầu

- Node.js **20.19 trở lên** hoặc **22.12 trở lên** để chạy Vite hiện tại.
- npm đi kèm Node.js.
- Không cần cài package cho mock server; frontend cài dependency bằng `npm ci` trong `client/`.

## Chạy ứng dụng

### 1. Cài dependency frontend

Từ thư mục gốc repository:

```powershell
Set-Location client
npm ci
```

### 2. Khởi động API mock

Mở terminal PowerShell thứ nhất tại thư mục gốc:

```powershell
node mock/server.mjs
```

Mặc định mock chạy tại `http://localhost:3001`. Mock giữ thay đổi trong bộ nhớ; khởi động lại server sẽ nạp lại dữ liệu ban đầu từ `mock/data/`.

### 3. Khởi động frontend

Mở terminal thứ hai tại thư mục gốc:

```powershell
Set-Location client
npm run dev
```

Mở địa chỉ local do Vite in ra trong terminal. Cấu hình Vite chuyển tiếp `/api/...` tới mock trên cổng `3001` ở cả chế độ phát triển và xem bản build. Frontend cần gọi API bằng đường dẫn tương đối `/api/...`.

## Chế độ mock

Đặt `MOCK_MODE` trước khi khởi động server. Dừng server hiện tại bằng `Ctrl+C` trước khi đổi chế độ.

```powershell
$env:MOCK_MODE = 'normal' # normal, slow, error hoặc empty
node mock/server.mjs
```

- `normal`: phản hồi sau khoảng 150 ms.
- `slow`: phản hồi sau khoảng 2 giây.
- `error`: trả HTTP 500, ngoại trừ đăng nhập.
- `empty`: các dữ liệu dạng danh sách trả về rỗng.

Có thể đổi cổng bằng `$env:PORT = '3002'` trước khi chạy mock. Nếu đổi cổng, cần đồng bộ proxy của Vite trước khi dùng frontend.

## Build và xem bản build

Để tạo `client/dist/` và chạy thử bản build, giữ mock hoạt động rồi chạy trong terminal:

```powershell
Set-Location client
npm run build
npx vite preview
```

`vite preview` cũng chuyển tiếp `/api` theo cấu hình trong `client/vite.config.js`. Sau thay đổi mã nguồn cuối cùng, cần build lại để cập nhật `client/dist/`.

## Kiểm tra hợp đồng API

Khởi động mới mock ở chế độ `normal`, sau đó mở terminal khác tại thư mục gốc và chạy:

```powershell
node tools/contract-check.mjs
```

Công cụ gửi các ví dụ trong `docs/api/` tới mock đang chạy tại `http://localhost:3001`. Các ví dụ có thể thay đổi trạng thái mock, vì vậy phải khởi động lại mock trước mỗi lượt kiểm tra đầy đủ. Có thể dùng `--base http://localhost:<cổng>` nếu mock chạy ở cổng khác.

## Kiểm tra frontend và hồi quy

Chạy từ thư mục `client/`:

```powershell
npm run lint
npm run build
npm run test:mock-modes
npm run test:responsive-supplement
npm run test:negative-business
npm run test:w3c-validation
```

Các test Playwright tự khởi động server riêng khi cần. W3C runner lưu snapshot HTML thật và thử gửi Nu Checker tự động; nếu dịch vụ từ chối kết nối, xem kết quả thủ công và giới hạn được ghi trong báo cáo W3C. Các kết quả kiểm thử PA#2 cũ vẫn ở `checks/` và `screenshots/`; bằng chứng PA#3 nằm trong `docs/pa3/evidence/`.

## Route hiện có

Các route dưới đây được khai báo và bảo vệ theo vai trò trong `client/src/App.jsx`.

| Route | Vai trò | Trạng thái |
|---|---|---|
| `/` | Visitor/Customer | G1 catalogue và chat/yêu cầu/đồng ý đề xuất G3/G6-Customer được tích hợp. |
| `/login` | Tất cả vai trò | G2 đăng nhập/đăng xuất và chuyển đến trang theo vai trò. |
| `/studio` | Admin | G4–G6-Admin và G10: hội thoại, clash check, đề xuất, booking và quản lý booking. |
| `/bookings/:id` | Customer | G7/G9: booking, lịch, reminders, ảnh preview, thanh toán thử nghiệm và nhận ảnh. |
| `/payments/test/:id` | Customer | Gateway thử nghiệm G7/G9; không thực hiện giao dịch tiền thật. |
| `/staff` | Staff | G8: công việc được giao, cập nhật tiến độ và tải ảnh preview. |
| `/superadmin` | Superadmin | G11: xem/tạo tài khoản Admin và xem/cập nhật cài đặt qua API mock. |

Ngày 30/11/2026, các trang chính đã được mở bằng tài khoản demo phù hợp. Luồng mẫu từ đồng ý đề xuất, xác nhận cọc, cập nhật job, thanh toán phần còn lại, Admin cập nhật link đến khách nhận ảnh đã chạy đến trạng thái `Hoàn thành` trên mock riêng. Contract checker đạt 57/57 ví dụ; lint/build được chạy trước bàn giao.

## Tài khoản và dữ liệu demo

Các tài khoản dưới đây được khai báo cho mock và ví dụ hợp đồng API; G2 dùng các tài khoản này để đăng nhập.

| Tên trong ví dụ | Vai trò | Email | Mật khẩu |
|---|---|---|---|
| `linh` | Customer | `linh@gradstudio.test` | `linh-demo` |
| `thao` | Admin | `thao@gradstudio.test` | `thao-demo` |
| `mai` | Staff — Makeup | `mai@gradstudio.test` | `mai-demo` |
| `tuan` | Staff — Nhiếp ảnh | `tuan@gradstudio.test` | `tuan-demo` |
| `superadmin` | Superadmin | `superadmin@gradstudio.test` | `superadmin-demo` |

Câu chuyện dữ liệu mẫu dùng xuyên suốt: Linh hỏi lịch chụp tốt nghiệp ngày 24/10/2026 lúc 09:00; Mai bận 08:00–12:00; lịch thay thế là makeup 13:00–14:00 với Mai và chụp 14:00–16:00 với Tuấn tại Phòng B. Booking `GS-1024` dùng gói Tốt nghiệp Premium, tổng giá 1.800.000đ, cọc 540.000đ và còn lại 1.260.000đ. Chỉ xác nhận đặt lịch sau khi thanh toán cọc thành công và kiểm tra lại tài nguyên.

## Cấu trúc repository

| Đường dẫn | Nội dung |
|---|---|
| `client/` | Mã nguồn React/Vite và bản build tạo tại `client/dist/`. |
| `client/public/assets/images/` | Nguồn ảnh dùng chung; PA#2 và các milestone React kế tiếp dùng cùng bộ ảnh. |
| `mock/server.mjs`, `mock/data/` | API mock và dữ liệu demo. |
| `docs/api/` | Hợp đồng endpoint, request/response và ví dụ kiểm tra. |
| `docs/pa3/` | Brief, rubric, tài liệu nghiệm thu và hồ sơ PA#3 (xem `docs/pa3/README.md`). |
| `docs/pa2/` | Hồ sơ lưu trữ PA#2; không phải hướng dẫn chạy PA#3. |
| `tools/contract-check.mjs` | Công cụ chạy ví dụ API trong hợp đồng trên mock. |
| `AGENTS.md` | Quy tắc phát triển PA#3 hiện hành. |
| `FRONTEND.md` | Thành viên, hướng dẫn, tài khoản demo, route mục tiêu, thư viện và phần chưa làm. |
| `SELF_ASSESSMENT_REPORT.md` | Ma trận minh chứng PA#3; điểm tự chấm cần nhóm thống nhất. |
| `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` | Audit cấu trúc, các file được giữ/cập nhật/xóa và kiểm tra sau cleanup. |
| `docs/pa3/PhanCongPA3.md` | Phân công và lịch triển khai PA#3. |
| `docs/pa3/ThongNhatKyThuatPA3.md` | Quyết định kỹ thuật và quy ước API đã thống nhất. |

## Nguyên tắc phát triển PA#3

1. Hoàn thiện và commit hợp đồng `docs/api/` trước thay đổi tương ứng ở `mock/`; chỉ phát triển frontend gọi API sau khi mock được cập nhật và kiểm tra.
2. Chỉ gọi endpoint đã có trong hợp đồng; dùng đường dẫn tương đối `/api/...` trong frontend.
3. Dùng Node.js built-in modules cho mock; không thêm backend hoặc dependency không cần thiết.
4. Xử lý đủ trạng thái tải, lỗi có thể thử lại và danh sách rỗng trên các màn hình lấy dữ liệu.
5. Booking chỉ được giữ sau xác nhận cọc thành công và kiểm tra tài nguyên. Không trình bày dữ liệu demo như giao dịch hoặc đồng bộ thật.
6. Không thêm nút đổi vai trò hoặc điều khiển giả lập demo; đổi vai trò bằng đăng xuất rồi đăng nhập bằng tài khoản demo tương ứng.

## Tài liệu liên quan

- [Hướng dẫn frontend và bảng route](FRONTEND.md)
- [Hồ sơ và tài liệu PA#3](README.md)
- [Phân công PA#3](PhanCongPA3.md)
- [Thống nhất kỹ thuật PA#3](ThongNhatKyThuatPA3.md)
- [Hợp đồng API](../api/README.md)
- [Brief final project](GradStudio-final-project-brief.pdf)
- [Rubric PA#3](PA3-rubric-react-front-end.pdf)
- [Tài liệu PA#2](../pa2/README.md)
