# Mock Mode Regression Test Report — GradStudio PA#3

**Ngày kiểm thử:** 30/11/2026
**Trạng thái repository trước khi test:** đang có thay đổi tài liệu phục vụ cleanup trên nhánh main; test chạy với ứng dụng hiện hành.
**Browser:** Google Chrome 158.0.8127.37 (headless, do Playwright điều khiển)
**Playwright:** 1.65.1
**Frontend URL:** http://127.0.0.1:50487 (Vite dev, cấu hình proxy tạm thời trong test runner)
**Mock API URL:** http://127.0.0.1:50486 (process riêng chạy mock/server.mjs)
**Viewport:** 360×900, 768×900, 1280×900; ảnh evidence chụp ở 1280px.
**Cách chạy lại:** từ client/, chạy npm run test:mock-modes. Script chọn cổng trống, restart đúng mock server cho từng mode, tạo rồi xóa Vite config tạm, và dừng chỉ các process do script tạo.

## A. Environment

- Mock mode lấy từ biến MOCK_MODE lúc khởi động; mỗi mode được xác nhận qua response/latency của GET /api/catalogue trước khi UI test.
- normal: khoảng 150ms; slow: gần 2000ms; error: HTTP 500, login vẫn HTTP 200; empty: danh sách rỗng.
- Test dùng tài khoản demo ghi trong FRONTEND.md; không ghi mật khẩu hoặc token vào screenshot.
- Lượt regression không sửa contract hoặc business logic; runner ghi kết quả vào report/evidence.
- Booking detail trong empty được giữ nguyên object và ảnh preview theo contract; chỉ API list trả mảng rỗng. Staff rỗng ở trạng thái seed ban đầu vì booking chưa cọc; slow E2E xác nhận jobs xuất hiện sau khi Customer cọc.

## B. Test Cases

| Test ID | Role | Route | Mock Mode | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|---|---|
| MODE-PROBE-NORMAL | Infrastructure | GET /api/catalogue | normal | Mode xác nhận bằng status/body và độ trễ thật của mock server. | GET /api/catalogue → HTTP 200, 165ms | **PASS** | Playwright test runner HTTP probe |
| NORMAL-VISITOR-HOME | Visitor | / | normal | Visitor xem Home công khai; catalogue theo mode; không cần token. | Home public hoạt động; GET /api/catalogue → HTTP 200. | **PASS** | — |
| NORMAL-VISITOR-PROTECTED-ROUTE | Visitor | /studio | normal | Unauthenticated redirect tới /login. | Visitor vào /studio được điều hướng tới /login. | **PASS** | Playwright URL assertion |
| NORMAL-CUSTOMER-LOGIN-PAGE | customer | / | normal | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /; API và giao diện normal đúng. Ảnh: docs/pa3/evidence/mock-modes/normal/customer.png | **PASS** | — |
| NORMAL-CUSTOMER-SEMANTIC | customer | / | normal | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./normal/customer.png) |
| NORMAL-CUSTOMER-RESPONSIVE | customer | / | normal | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./normal/customer.png) |
| NORMAL-CUSTOMER-RUNTIME | customer | / | normal | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./normal/customer.png) |
| NORMAL-CUSTOMER-BOOKING-DETAIL | customer | /bookings/GS-1024 | normal | HTTP 200; booking, preview và trạng thái được render. | GET /api/bookings/GS-1024 → HTTP 200; UI ở trạng thái mong đợi. | **PASS** | Playwright response assertion |
| NORMAL-CUSTOMER-BOOKING-RESPONSIVE | customer | /bookings/GS-1024 | normal | Booking/gallery không tràn ngang tại 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | Playwright viewport assertions |
| NORMAL-ADMIN-LOGIN-PAGE | admin | /studio | normal | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /studio; API và giao diện normal đúng. Ảnh: docs/pa3/evidence/mock-modes/normal/admin.png | **PASS** | — |
| NORMAL-ADMIN-SEMANTIC | admin | /studio | normal | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./normal/admin.png) |
| NORMAL-ADMIN-RESPONSIVE | admin | /studio | normal | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./normal/admin.png) |
| NORMAL-ADMIN-RUNTIME | admin | /studio | normal | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./normal/admin.png) |
| NORMAL-STAFF-LOGIN-PAGE | staff | /staff | normal | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /staff; API và giao diện normal đúng. Ảnh: docs/pa3/evidence/mock-modes/normal/staff.png | **PASS** | — |
| NORMAL-STAFF-SEMANTIC | staff | /staff | normal | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./normal/staff.png) |
| NORMAL-STAFF-RESPONSIVE | staff | /staff | normal | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./normal/staff.png) |
| NORMAL-STAFF-RUNTIME | staff | /staff | normal | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./normal/staff.png) |
| NORMAL-SUPERADMIN-LOGIN-PAGE | superadmin | /superadmin | normal | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /superadmin; API và giao diện normal đúng. Ảnh: docs/pa3/evidence/mock-modes/normal/superadmin.png | **PASS** | — |
| NORMAL-SUPERADMIN-SEMANTIC | superadmin | /superadmin | normal | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./normal/superadmin.png) |
| NORMAL-SUPERADMIN-RESPONSIVE | superadmin | /superadmin | normal | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./normal/superadmin.png) |
| NORMAL-SUPERADMIN-RUNTIME | superadmin | /superadmin | normal | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./normal/superadmin.png) |
| NORMAL-PROTECTED-ROLE-MATRIX | All signed-in roles | Protected routes | normal | ProtectedRoute từ chối mọi tổ hợp sai role trong ma trận kiểm tra. | Customer→Studio/Staff, Admin→Superadmin, Staff→Studio, Superadmin→Studio đều redirect đúng. | **PASS** | Playwright URL assertions |
| MODE-PROBE-SLOW | Infrastructure | GET /api/catalogue | slow | Mode xác nhận bằng status/body và độ trễ thật của mock server. | GET /api/catalogue → HTTP 200, 2010ms | **PASS** | Playwright test runner HTTP probe |
| SLOW-VISITOR-HOME | Visitor | / | slow | Visitor xem Home công khai; catalogue theo mode; không cần token. | Home public hoạt động; GET /api/catalogue → HTTP 200. | **PASS** | — |
| SLOW-VISITOR-PROTECTED-ROUTE | Visitor | /studio | slow | Unauthenticated redirect tới /login. | Visitor vào /studio được điều hướng tới /login. | **PASS** | Playwright URL assertion |
| SLOW-CUSTOMER-LOGIN-PAGE | customer | / | slow | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /; API và giao diện slow đúng. Ảnh: docs/pa3/evidence/mock-modes/slow/customer-loading.png | **PASS** | — |
| SLOW-CUSTOMER-SEMANTIC | customer | / | slow | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./slow/customer-loading.png) |
| SLOW-CUSTOMER-RESPONSIVE | customer | / | slow | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./slow/customer-loading.png) |
| SLOW-CUSTOMER-RUNTIME | customer | / | slow | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./slow/customer-loading.png) |
| SLOW-CUSTOMER-BOOKING-DETAIL | customer | /bookings/GS-1024 | slow | HTTP 200; booking, preview và trạng thái được render. | GET /api/bookings/GS-1024 → HTTP 200; UI ở trạng thái mong đợi. | **PASS** | Playwright response assertion |
| SLOW-CUSTOMER-BOOKING-RESPONSIVE | customer | /bookings/GS-1024 | slow | Booking/gallery không tràn ngang tại 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | Playwright viewport assertions |
| SLOW-ADMIN-LOGIN-PAGE | admin | /studio | slow | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /studio; API và giao diện slow đúng. Ảnh: docs/pa3/evidence/mock-modes/slow/admin-loading.png | **PASS** | — |
| SLOW-ADMIN-SEMANTIC | admin | /studio | slow | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./slow/admin-loading.png) |
| SLOW-ADMIN-RESPONSIVE | admin | /studio | slow | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./slow/admin-loading.png) |
| SLOW-ADMIN-RUNTIME | admin | /studio | slow | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./slow/admin-loading.png) |
| SLOW-STAFF-LOGIN-PAGE | staff | /staff | slow | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /staff; API và giao diện slow đúng. Ảnh: docs/pa3/evidence/mock-modes/slow/staff-loading.png | **PASS** | — |
| SLOW-STAFF-SEMANTIC | staff | /staff | slow | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./slow/staff-loading.png) |
| SLOW-STAFF-RESPONSIVE | staff | /staff | slow | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./slow/staff-loading.png) |
| SLOW-STAFF-RUNTIME | staff | /staff | slow | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./slow/staff-loading.png) |
| SLOW-SUPERADMIN-LOGIN-PAGE | superadmin | /superadmin | slow | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /superadmin; API và giao diện slow đúng. Ảnh: docs/pa3/evidence/mock-modes/slow/superadmin-loading.png | **PASS** | — |
| SLOW-SUPERADMIN-SEMANTIC | superadmin | /superadmin | slow | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./slow/superadmin-loading.png) |
| SLOW-SUPERADMIN-RESPONSIVE | superadmin | /superadmin | slow | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./slow/superadmin-loading.png) |
| SLOW-SUPERADMIN-RUNTIME | superadmin | /superadmin | slow | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./slow/superadmin-loading.png) |
| SLOW-PROTECTED-ROLE-MATRIX | All signed-in roles | Protected routes | slow | ProtectedRoute từ chối mọi tổ hợp sai role trong ma trận kiểm tra. | Customer→Studio/Staff, Admin→Superadmin, Staff→Studio, Superadmin→Studio đều redirect đúng. | **PASS** | Playwright URL assertions |
| SLOW-CUSTOMER-SEND-MESSAGE-ACTION | Customer | / | slow | HTTP 200, disabled và một POST. | POST /api/conversations/conv-linh/messages → HTTP 200; nút disabled; đúng 1 request; Đã gửi tin nhắn đến studio. | **PASS** | Playwright request/response assertion |
| SLOW-CUSTOMER-SEND-MESSAGE | Customer | / | slow | POST message thành công; submit disabled; click lặp không tạo request trùng. | Tin nhắn xuất hiện trên Home sau response HTTP 200. | **PASS** | Playwright request/response assertion |
| SLOW-CUSTOMER-BOOKING-REQUEST-ACTION | Customer | / | slow | HTTP 201, disabled và một POST. | POST /api/conversations/conv-linh/request → HTTP 201; nút disabled; đúng 1 request; Đã gửi yêu cầu kiểm tra lịch (req-linh) | **PASS** | Playwright request/response assertion |
| SLOW-CUSTOMER-BOOKING-REQUEST | Customer | / | slow | POST request HTTP 201; disabled; request đúng một lần và hiển thị mã trả về. | UI hiển thị requestId req-linh và giờ 10:00 từ response. | **PASS** | Playwright request/response assertion |
| SLOW-ADMIN-REPLY | Admin | /studio | slow | Admin reply POST HTTP 200; disabled; một request; nội dung được thêm vào hội thoại. | POST /api/conversations/conv-linh/messages → HTTP 200; nút disabled; đúng 1 request; Regression slow: studio đã nhận tin nhắn. | **PASS** | Playwright request/response assertion |
| SLOW-ADMIN-CLASH-CHECK | Admin | /studio | slow | POST clash-check HTTP 200; disabled; UI hiển thị xung đột/đề xuất. | POST /api/clash-check → HTTP 200; nút disabled; đúng 1 request; Có xung đột lúc 09:00–10:00 | **PASS** | Playwright request/response assertion |
| SLOW-ADMIN-PROPOSAL | Admin | /studio | slow | Proposal POST HTTP 200; disabled và proposal chuyển pending. | POST /api/conversations/conv-linh/proposal → HTTP 200; nút disabled; đúng 1 request; Đã gửi đề xuất vào hội thoại. | **PASS** | Playwright request/response assertion |
| SLOW-CUSTOMER-AGREE-PROPOSAL | Customer | / | slow | POST agree HTTP 200; trạng thái hội thoại chuyển Đã chốt lịch. | POST /api/conversations/conv-linh/agree → HTTP 200; nút disabled; đúng 1 request; Đã xác nhận đồng ý khung giờ đề xuất. | **PASS** | Playwright request/response assertion |
| SLOW-CUSTOMER-DEPOSIT-START | Customer | /bookings/GS-1024 | slow | Button disabled; một POST; response có gateway URL. | POST → HTTP 200; chuyển tới Test Payment. | **PASS** | Playwright response + URL assertion |
| SLOW-CUSTOMER-DEPOSIT-CONFIRM | Customer | /payments/test/GS-1024 | slow | Confirm HTTP 200; trạng thái đã cọc và booking hold. | POST → HTTP 200; UI xác nhận cọc thành công. | **PASS** | Playwright response + UI assertion |
| SLOW-STAFF-UPDATE-JOB | Staff | /staff | slow | PATCH job HTTP 200; disabled; một request và trạng thái UI đổi. | PATCH /api/staff/jobs/job-1024-photo → HTTP 200; nút disabled; đúng 1 request; Đã cập nhật: Đang thực hiện. | **PASS** | Playwright request/response assertion |
| SLOW-STAFF-UPLOAD-PREVIEW | Staff | /staff | slow | Upload preview HTTP 201; nút disabled; một POST; ảnh hiện trong danh sách. | POST /api/bookings/GS-1024/photos/preview → HTTP 201; nút disabled; đúng 1 request; Đã thêm ảnh “Ảnh regression slow” | **PASS** | Playwright file upload + network response |
| SLOW-CUSTOMER-REMAINING-START | Customer | /bookings/GS-1024 | slow | Chọn ảnh; button disabled; một POST; mở Test Payment. | POST → HTTP 200; gallery photo selection được gửi. | **PASS** | Playwright response + URL assertion |
| SLOW-CUSTOMER-REMAINING-CONFIRM | Customer | /payments/test/GS-1024 | slow | Thanh toán còn lại hoàn tất; amount due bằng 0. | POST → HTTP 200; UI xác nhận đã thanh toán đủ 100%. | **PASS** | Playwright response + UI assertion |
| SLOW-ADMIN-SAVE-FINAL-LINK | Admin | /studio | slow | PATCH booking HTTP 200; disabled; một request và link được lưu. | PATCH /api/bookings/GS-1024 → HTTP 200; nút disabled; đúng 1 request; Đã lưu link ảnh hoàn thiện. | **PASS** | Playwright request/response assertion |
| SLOW-CUSTOMER-RECEIVE-FINAL | Customer | /bookings/GS-1024 | slow | POST receive HTTP 200; disabled; booking và conversation Hoàn thành. | POST /api/bookings/GS-1024/receive → HTTP 200; nút disabled; đúng 1 request; Đã xác nhận nhận ảnh hoàn thiện. | **PASS** | Playwright request/response assertion |
| SLOW-SUPERADMIN-SAVE-SETTINGS | Superadmin | /superadmin | slow | PUT settings HTTP 200; disabled; một request và form còn giá trị mới. | PUT /api/admin/settings → HTTP 200; nút disabled; đúng 1 request; UI cập nhật. | **PASS** | Playwright request/response assertion |
| SLOW-E2E-FINAL-STATE | Customer/Admin/Staff | /bookings/GS-1024 | slow | Booking completed; conversation completed; uploaded photo and final link persisted in live mock. | Luồng UI dùng mock thật: deposit → Staff patch/upload → chọn ảnh → remaining → Admin final link → Customer receive; API write responses đều thành công. | **PASS** | Playwright DOM + API responses |
| MODE-PROBE-ERROR | Infrastructure | GET /api/catalogue | error | Mode xác nhận bằng status/body và độ trễ thật của mock server. | GET /api/catalogue → HTTP 500, 12ms | **PASS** | Playwright test runner HTTP probe |
| ERROR-VISITOR-HOME | Visitor | / | error | Visitor xem Home công khai; catalogue theo mode; không cần token. | Home public hoạt động; GET /api/catalogue → HTTP 500. | **PASS** | — |
| ERROR-VISITOR-PROTECTED-ROUTE | Visitor | /studio | error | Unauthenticated redirect tới /login. | Visitor vào /studio được điều hướng tới /login. | **PASS** | Playwright URL assertion |
| ERROR-CUSTOMER-LOGIN-PAGE | customer | / | error | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /; API và giao diện error đúng. Ảnh: docs/pa3/evidence/mock-modes/error/customer-error.png | **PASS** | — |
| ERROR-CUSTOMER-SEMANTIC | customer | / | error | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./error/customer-error.png) |
| ERROR-CUSTOMER-RESPONSIVE | customer | / | error | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./error/customer-error.png) |
| ERROR-CUSTOMER-RETRY | customer | / | error | Bấm Retry gửi lại GET /api/catalogue, nhận HTTP 500, giữ ErrorState. | Retry tạo request GET /api/catalogue mới; HTTP 500; ErrorState vẫn hiển thị. | **PASS** | [evidence](./error/customer-error.png) |
| ERROR-CUSTOMER-RUNTIME | customer | / | error | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./error/customer-error.png) |
| ERROR-CUSTOMER-BOOKING-DETAIL | customer | /bookings/GS-1024 | error | HTTP 500; ErrorState và nút Retry. | GET /api/bookings/GS-1024 → HTTP 500; UI ở trạng thái mong đợi. | **PASS** | Playwright response assertion |
| ERROR-CUSTOMER-BOOKING-RETRY | customer | /bookings/GS-1024 | error | Retry gọi lại booking detail và nhận HTTP 500. | Retry booking detail gọi lại API và giữ ErrorState. | **PASS** | Playwright response assertion |
| ERROR-CUSTOMER-BOOKING-RESPONSIVE | customer | /bookings/GS-1024 | error | Booking/gallery không tràn ngang tại 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | Playwright viewport assertions |
| ERROR-ADMIN-LOGIN-PAGE | admin | /studio | error | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /studio; API và giao diện error đúng. Ảnh: docs/pa3/evidence/mock-modes/error/admin-error.png | **PASS** | — |
| ERROR-ADMIN-SEMANTIC | admin | /studio | error | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./error/admin-error.png) |
| ERROR-ADMIN-RESPONSIVE | admin | /studio | error | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./error/admin-error.png) |
| ERROR-ADMIN-RETRY | admin | /studio | error | Bấm Retry gửi lại GET /api/conversations, nhận HTTP 500, giữ ErrorState. | Retry tạo request GET /api/conversations mới; HTTP 500; ErrorState vẫn hiển thị. | **PASS** | [evidence](./error/admin-error.png) |
| ERROR-ADMIN-RUNTIME | admin | /studio | error | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./error/admin-error.png) |
| ERROR-STAFF-LOGIN-PAGE | staff | /staff | error | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /staff; API và giao diện error đúng. Ảnh: docs/pa3/evidence/mock-modes/error/staff-error.png | **PASS** | — |
| ERROR-STAFF-SEMANTIC | staff | /staff | error | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./error/staff-error.png) |
| ERROR-STAFF-RESPONSIVE | staff | /staff | error | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./error/staff-error.png) |
| ERROR-STAFF-RETRY | staff | /staff | error | Bấm Retry gửi lại GET /api/staff/jobs, nhận HTTP 500, giữ ErrorState. | Retry tạo request GET /api/staff/jobs mới; HTTP 500; ErrorState vẫn hiển thị. | **PASS** | [evidence](./error/staff-error.png) |
| ERROR-STAFF-RUNTIME | staff | /staff | error | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./error/staff-error.png) |
| ERROR-SUPERADMIN-LOGIN-PAGE | superadmin | /superadmin | error | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /superadmin; API và giao diện error đúng. Ảnh: docs/pa3/evidence/mock-modes/error/superadmin-error.png | **PASS** | — |
| ERROR-SUPERADMIN-SEMANTIC | superadmin | /superadmin | error | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./error/superadmin-error.png) |
| ERROR-SUPERADMIN-RESPONSIVE | superadmin | /superadmin | error | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./error/superadmin-error.png) |
| ERROR-SUPERADMIN-RETRY | superadmin | /superadmin | error | Bấm Retry gửi lại GET /api/admin/accounts, nhận HTTP 500, giữ ErrorState. | Retry tạo request GET /api/admin/accounts mới; HTTP 500; ErrorState vẫn hiển thị. | **PASS** | [evidence](./error/superadmin-error.png) |
| ERROR-SUPERADMIN-RUNTIME | superadmin | /superadmin | error | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./error/superadmin-error.png) |
| ERROR-PROTECTED-ROLE-MATRIX | All signed-in roles | Protected routes | error | ProtectedRoute từ chối mọi tổ hợp sai role trong ma trận kiểm tra. | Customer→Studio/Staff, Admin→Superadmin, Staff→Studio, Superadmin→Studio đều redirect đúng. | **PASS** | Playwright URL assertions |
| MODE-PROBE-NORMAL-AFTER-ERROR | Infrastructure | GET /api/catalogue | normal | Sau restart, server thực sự đổi từ error sang normal. | GET /api/catalogue → HTTP 200, 162ms | **PASS** | Playwright test runner HTTP probe |
| ERROR-RETRY-AFTER-RESTART | Admin | /studio | error → normal | Retry gọi API trên server mới; xử lý token cũ; login lại; dữ liệu tải thành công trong SPA không reload. | Retry nhận 401 vì mock restart làm mất token; đăng nhập lại; /studio tải dữ liệu normal, document navigation không tăng. | **PASS** | Playwright response + URL + navigation timing |
| MODE-PROBE-EMPTY | Infrastructure | GET /api/catalogue | empty | Empty mode xác nhận qua HTTP 200 và services=[] sau restart. | GET /api/catalogue → HTTP 200, 20ms, services=[] | **PASS** | Playwright test runner HTTP probe |
| EMPTY-VISITOR-HOME | Visitor | / | empty | Visitor xem Home công khai; catalogue theo mode; không cần token. | Home public hoạt động; GET /api/catalogue → HTTP 200. | **PASS** | — |
| EMPTY-VISITOR-PROTECTED-ROUTE | Visitor | /studio | empty | Unauthenticated redirect tới /login. | Visitor vào /studio được điều hướng tới /login. | **PASS** | Playwright URL assertion |
| EMPTY-CUSTOMER-LOGIN-PAGE | customer | / | empty | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /; API và giao diện empty đúng. Ảnh: docs/pa3/evidence/mock-modes/empty/customer-empty.png | **PASS** | — |
| EMPTY-CUSTOMER-SEMANTIC | customer | / | empty | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./empty/customer-empty.png) |
| EMPTY-CUSTOMER-RESPONSIVE | customer | / | empty | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./empty/customer-empty.png) |
| EMPTY-CUSTOMER-RUNTIME | customer | / | empty | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./empty/customer-empty.png) |
| EMPTY-CUSTOMER-BOOKING-DETAIL | customer | /bookings/GS-1024 | empty | GET booking detail vẫn trả object/ảnh; empty chỉ áp dụng cho API danh sách. | GET /api/bookings/GS-1024 → HTTP 200; detail vẫn có 1 ảnh preview theo contract. | **PASS** | Playwright response assertion |
| EMPTY-CUSTOMER-BOOKING-RESPONSIVE | customer | /bookings/GS-1024 | empty | Booking/gallery không tràn ngang tại 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | Playwright viewport assertions |
| EMPTY-ADMIN-LOGIN-PAGE | admin | /studio | empty | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /studio; API và giao diện empty đúng. Ảnh: docs/pa3/evidence/mock-modes/empty/admin-empty.png | **PASS** | — |
| EMPTY-ADMIN-SEMANTIC | admin | /studio | empty | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./empty/admin-empty.png) |
| EMPTY-ADMIN-RESPONSIVE | admin | /studio | empty | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./empty/admin-empty.png) |
| EMPTY-ADMIN-RUNTIME | admin | /studio | empty | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./empty/admin-empty.png) |
| EMPTY-STAFF-LOGIN-PAGE | staff | /staff | empty | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /staff; API và giao diện empty đúng. Ảnh: docs/pa3/evidence/mock-modes/empty/staff-empty.png | **PASS** | — |
| EMPTY-STAFF-SEMANTIC | staff | /staff | empty | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./empty/staff-empty.png) |
| EMPTY-STAFF-RESPONSIVE | staff | /staff | empty | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./empty/staff-empty.png) |
| EMPTY-STAFF-RUNTIME | staff | /staff | empty | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./empty/staff-empty.png) |
| EMPTY-SUPERADMIN-LOGIN-PAGE | superadmin | /superadmin | empty | Đăng nhập demo trả HTTP 200; điều hướng đúng landing page; page tải đúng trạng thái mode. | Login HTTP 200; route /superadmin; API và giao diện empty đúng. Ảnh: docs/pa3/evidence/mock-modes/empty/superadmin-empty.png | **PASS** | — |
| EMPTY-SUPERADMIN-SEMANTIC | superadmin | /superadmin | empty | Một h1; control có label; button có tên; anchor hash tồn tại; ảnh tải được; không có chat overlay. | Một h1; controls/links/images hợp lệ; chat không phủ nội dung. | **PASS** | [evidence](./empty/superadmin-empty.png) |
| EMPTY-SUPERADMIN-RESPONSIVE | superadmin | /superadmin | empty | Không horizontal overflow; controls nằm trong viewport ở 360, 768, 1280px. | Không tràn ngang/không phần tử tương tác nằm ngoài viewport (360px:360px, 768px:768px, 1280px:1280px); chat ở flow trang. | **PASS** | [evidence](./empty/superadmin-empty.png) |
| EMPTY-SUPERADMIN-RUNTIME | superadmin | /superadmin | empty | Không có lỗi JavaScript nghiêm trọng. | Không có pageerror hoặc console.error. | **PASS** | [evidence](./empty/superadmin-empty.png) |
| EMPTY-PROTECTED-ROLE-MATRIX | All signed-in roles | Protected routes | empty | ProtectedRoute từ chối mọi tổ hợp sai role trong ma trận kiểm tra. | Customer→Studio/Staff, Admin→Superadmin, Staff→Studio, Superadmin→Studio đều redirect đúng. | **PASS** | Playwright URL assertions |
| W3C-VALIDATOR | All | Rendered React routes | all | W3C Validator: 0 errors. | W3C endpoint trả HTTP 403 (Cloudflare challenge); validator.nu trả HTTP 502. Chỉ gửi HTML probe trống, không gửi HTML dự án. DOM semantic assertions đã chạy riêng. | **BLOCKED** | — |

## C. Summary

- **Tổng test:** 114; **PASS:** 113; **FAIL:** 0; **BLOCKED:** 1.

### Theo role

| Role | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|
| Visitor | 8 | 0 | 0 |
| Customer | 11 | 0 | 0 |
| Admin | 6 | 0 | 0 |
| Staff | 3 | 0 | 0 |
| Superadmin | 1 | 0 | 0 |
| All signed-in roles | 4 | 0 | 0 |

### Theo mock mode

| Mode | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|
| normal | 23 | 0 | 0 |
| slow | 40 | 0 | 0 |
| error | 27 | 0 | 0 |
| empty | 22 | 0 | 0 |

### G1–G11 theo bốn mode

Ô PASS trong bảng này chứng minh trạng thái route/API của mode; thao tác ghi nghiệp vụ được chạy trong slow mode theo test IDs ở trên. Các luồng ghi không liên quan không được suy diễn là đã test ở error/empty.

| Feature | normal | slow | error | empty |
|---|---|---|---|---|
| G1 | PASS | PASS · load | PASS | PASS |
| G2 | PASS | PASS · load | PASS | PASS |
| G3 | PASS | PASS | PASS | PASS |
| G4 | PASS | PASS | PASS | PASS |
| G5 | PASS | PASS | PASS | PASS |
| G6 | PASS | PASS | PASS | PASS |
| G7 | PASS | PASS | PASS | PASS |
| G8 | PASS | PASS | PASS | PASS |
| G9 | PASS | PASS | PASS | PASS |
| G10 | PASS | PASS | PASS | PASS |
| G11 | PASS | PASS | PASS | PASS |

## D. Issues Found

- Không phát hiện lỗi test có trạng thái FAIL.

### BLOCKED / giới hạn

- Không có test BLOCKED nào khác ngoài W3C Validator.
- **W3C Validator:** BLOCKED do endpoint không khả dụng từ môi trường kiểm thử: W3C trả HTTP 403 (Cloudflare challenge), validator.nu trả HTTP 502. Chỉ gửi HTML probe trống để kiểm tra kết nối; không gửi HTML dự án. Playwright DOM/semantic assertions đã chạy riêng nhưng không thay thế kết quả W3C.
- Mock fixture ban đầu chưa cọc nên GET /api/staff/jobs trả 200 {items: []} trong normal/empty. Đây là trạng thái theo business rule; slow mode xác nhận job xuất hiện sau confirm cọc.
- Chế độ error cố ý làm mọi endpoint ngoại trừ login trả 500. Retry trước khi restart tiếp tục lỗi 500; sau restart token cũ trả 401, phải login lại. Test ghi nhận đủ chuỗi này.

## E. Final Assessment

Đánh giá bốn mock modes theo các route Customer/Admin/Staff/Superadmin và Visitor dựa trên API response cùng UI thực tế. Lượt này đạt cho toàn bộ case sản phẩm đã chạy; riêng probe Nu tự động bị BLOCKED vì dịch vụ bên ngoài.

### Follow-up W3C — 30/11/2026

Trong lượt 114 case, Nu trả HTTP 403 và validator.nu trả HTTP 502. Sau khi sửa các snapshot, người dùng tải lại thủ công toàn bộ 11 file lên Nu và xác nhận **11/11 PASS, 0 HTML Errors**. Vì vậy, yêu cầu kiểm tra W3C đã được xác nhận thủ công; bộ đếm lịch sử của lượt tự động vẫn giữ 113 PASS / 0 FAIL / 1 BLOCKED. Warnings/Info của lượt thủ công không được cung cấp. Chi tiết: [W3C_VALIDATION_REPORT.md](../w3c/W3C_VALIDATION_REPORT.md).
