# Hội thoại, lịch và booking (PA#4)

Phần này cung cấp nội dung ghép vào BACKEND.md §4–5 và §9–10; không thay phần accounts/settings/upload/payments của Tuấn/Phúc.

## §4 — Mô hình dữ liệu và transaction

| Bảng | Dữ liệu và liên kết |
|---|---|
| conversations | customer_id FK users; status tự chuyển; request JSON chứa packageId/headcount/extras và giờ mong muốn; block_reason dùng cho canCreateBooking; updated_at để sắp danh sách |
| messages | conversation_id FK; sender customer/admin; body plain text; id từ msg_seq, tạo bằng clock_timestamp |
| proposals | conversation_id FK; giữ lịch sử pending/agreed/declined/superseded; giờ lưu phút nửa mở, staff lưu tên hiển thị; id đầu proposal-linh, sau -2/-3… dưới khóa hội thoại |
| bookings | conversation_id UNIQUE: một hội thoại gắn đúng một booking kể cả đã hủy. Staff lưu user id, giờ lưu phút, snapshot total/deposit/remaining_due và headcount; unitPrice suy từ total/headcount, không đọc giá mới để đổi tiền booking cũ |
| staff_unavailability | lịch bận cá nhân theo ngày, staff_id; cộng với booking Đã đặt lịch/Hoàn thành để kiểm lịch |
| jobs/reminders/payments | dùng helper đã bàn giao; không tự UPDATE payments hoặc xóa jobs. Đổi lịch đồng bộ việc và rebuild nhắc; hủy supersede nhắc chưa gửi, giữ việc và tiền đã nhận |

Không đổi schema, seed, dependency hoặc biến môi trường.

- `checkSlot(db,slot)` giữ chữ ký TN §5.2, chỉ kiểm nhân sự và phòng; giờ mở cửa được kiểm riêng ở Admin clash/proposal/create/PATCH. Nhờ vậy đổi giờ mở cửa sau khi đã agreed không làm khách mất booking lúc xác nhận cọc.
- Phòng chỉ chặn trong giờ chụp; thợ makeup chỉ giờ makeup, thợ chụp chỉ giờ chụp; một người có nhiều kỹ năng vẫn bị kiểm cả hai vai trò trên các booking khác. Việc chỉnh ảnh không có slot. Khoảng kết thúc đúng lúc slot khác bắt đầu hợp lệ.
- Gợi ý giữ tài nguyên đã chọn, bắt đầu sau cuối khoảng chặn +60 phút, làm tròn lên giờ chẵn, tối đa ba; mỗi ứng viên được kiểm lại R1 và giờ mở cửa. PackageId quyết định thời lượng chụp; không có thì 2 giờ. Không tìm được thì [].
- `current` khóa users row theo khách, rồi khóa hội thoại được chọn. Hai tin đầu song song không tạo hai thread mở. Chọn hội thoại chưa có booking trước; nếu chat không có thread mở thì nối thread chưa hoàn thành có tin gần nhất; request luôn mở mới khi thread cụ thể đã có booking.
- Propose/create/PATCH lấy `lockSchedule` trước khóa hội thoại/booking, cùng thứ tự với confirm deposit. Reply/propose/request giữ khóa hội thoại để proposal superseded/agreed và tạo booking không vượt nhau. Hai create từ một proposal chỉ một 201, request kia 409.
- Khi khách gửi yêu cầu mới, so giờ/ngày với proposal mới nhất, không chỉ so với yêu cầu mong muốn cũ. Chọn package cho một agreement cũ chưa xác định gói cũng yêu cầu proposal mới. Chỉ đổi trang phục không vô hiệu hóa giờ đã agree.
- `setState` tiếp tục là writer dùng chung cho Phúc; completion và remaining=0 đã có từ base commit, không đổi chữ ký hoặc phá endpoint receive.

## §5 — Ma trận quy tắc và bằng chứng

| Quy tắc | File thực thi | Test HTTP | Request mẫu / kiểm tra |
|---|---|---|---|
| R1 | server/src/scheduling/{engine,hours,suggest,routes}.js | R1-scheduling.test.js (7 test) và R4-deposit-booking.test.js hiện có | POST /api/clash-check: 24/10 09:00, Mai/Tuấn, Phòng B → hasClash true, gọi tên Mai 08:00–12:00, gợi ý 13:00–14:00/14:00–16:00. Ví dụ runnable trong 03-chat.md |
| R2 | conversations/{repo,service,routes}.js và bookings/service.js | R2-conversations-bookings.test.js; R2-request-revision.test.js | POST /bookings trước agree → 409; POST /conversations/conv-linh/agree proposal-linh → 200; POST /bookings → 201 GS-1024. Proposal cũ → 409; current/race/request thay đổi/costume-only đều có test |
| R3 giá | http/money.js (giữ nguyên), bookings/{repo,service,view}.js | R3 per-person…; R3 booking refuses client money… trong R2-conversations-bookings.test.js | pkg-premium → 1.8M/540k/1.26M; pkg-yearbook-class ×10 → 3.5M/1.05M/2.45M, unitPrice 350k dù catalogue price đổi. Gửi price/amount → 400 |
| R7 | bookings/{service,repo,routes,locks}.js | R7-booking-changes.test.js (8 test) | PATCH GS-1003 shoot 10:00–11:00 → 200; cancel true → Đã hủy, nhả lịch; pending còn hạn → 409 có HH:MM; photo đang làm/xong hoặc booking hoàn thành/hủy → 409; no-op không rebuild/khóa |
| S1 lọc/sort | conversations/repo.js, bookings/repo.js và schema zod strict | S1 S4 lists whitelist…; S1 S4 clash…; S1 S4 PATCH… | status object/SQL payload/sort lạ → 400 có fields; không nối dữ liệu request vào SQL, tên sort chỉ date/-date và CASE SQL cố định |
| S4 ownership | routes requireRole + load access trước validate body; service kiểm lại dưới lock | S1 S4 lists… và PATCH… | customer2 gửi vào conv-linh → 403 dù body sai; Linh đọc booking customer2 → 403; Linh create/PATCH → 403; staff/superadmin không được vào module; không token 401 |
| R6 link/receive | bookings/service.js + fulfilment có sẵn từ base | R6 R7 final link…; R6-receive.test.js cũ | Link chỉ khi đủ tiền và edit Hoàn thành; PATCH link GS-1002 rồi customer2 POST receive → 200 và conversation Hoàn thành; không PATCH status trực tiếp |

Các file test hiện có giữ nguyên. Mỗi test mới có nhánh request thành công; không skip/only/todo hoặc đổi assert cũ để làm xanh. Các commit docs → test đỏ → code cho R1, R2/R3, R7 giữ nguyên trình tự. Hai lỗi request-revision được thêm test đỏ riêng rồi fix, không viết lại lịch sử.

## Cách chạy

Node 22 + PostgreSQL 17; `DATABASE_URL` trỏ DB test riêng. `npm test` reset schema/seed, không dùng DB đang làm việc.

```sh
cd server
npm ci --ignore-scripts
npm test
```

Sau đó seed DB dev riêng, start server, chạy contract trên seed mới trước mỗi file:

```sh
node tools/contract-check.mjs --only 03-chat.md --strict-values
node tools/contract-check.mjs --only 04-bookings.md --strict-values
node tools/contract-check.mjs --only 06-admin.md --strict-values
```

Seed lại trước mỗi lệnh, theo README/BACKEND. `03` và `04` có login example để token placeholders hoạt động khi chọn riêng một file. Checker hiện vẫn kiểm toàn bộ endpoint inventory của README dù dùng --only; vì vậy có exit 1 do endpoint không có trong file được chọn. Không coi các lỗi inventory đó là HTTP ví dụ pass. `06` còn phần accounts/settings của Tuấn chưa triển khai nên các request đó 404; phần PATCH/receive của Minh có kiểm riêng.

## Client

- Giữ layout React/Vite và CSS hiện có. Studio có bộ lọc hội thoại, bộ lọc/sắp xếp booking gọi query server; lịch tài nguyên kiểm range riêng, hiển thị lý do và gợi ý, gói/thời lượng và nhân sự, thay proposal; booking form dùng canCreateBooking/lý do server, headcount và thợ chỉnh ảnh.
- BookingManager dùng khóa và lý do server cho đổi/hủy/link, hiển thị payments và lateReceived, thông báo giữ công việc khi hủy. Không gửi trường tiền/status để sửa.
- CustomerChatSection dùng current khi chưa chọn thread; theo conversationId server trả, cho chọn thread cụ thể, gửi packageId/headcount/extras, đồng ý/từ chối chỉ pending, hiển thị history superseded. Giờ mong muốn không bị hardcode 08:00–20:00.
- useWorkspaceRequest dùng AuthContext và LoginPage hiện có để xử lý 401 trên màn hình của Minh: clear session bằng logout, điều hướng đăng nhập với notice. Không sửa AuthContext/apiClient. Có thay đổi nhỏ ở ProtectedRoute của Tuấn để truyền notice từ location khi chính ProtectedRoute điều hướng sau logout; giữ nguyên kiểm role/quyền. Thay đổi hỗ trợ này cần Tuấn đọc khi ghép nhánh.

## §9–10 — Phạm vi và các điểm phụ thuộc

- Tất cả 10 endpoint được giao Minh đã triển khai (bao gồm các phương thức trên cùng prefix); không thêm schema hay API ngoài contract.
- Package và headcount không đổi sau create, không đổi staff/extras trong PATCH, không kiểm trùng trang phục; hoàn tiền ngoài hệ thống.
- API catalogue, accounts/settings/upload của Tuấn và selection/remaining-payment start/jobs/reminder sending của Phúc vẫn nằm ngoài phạm vi này. Catalogue trong base còn router khung, nên Studio hiển thị lỗi/thử lại cho danh sách gói cho tới khi Tuấn triển khai. Không thêm mock/fallback dữ liệu vào production để che điểm phụ thuộc.
- Kiểm giao diện chức năng trong môi trường test có thể dùng catalogue fixture lấy từ seed (duy nhất catalogue), còn mọi endpoint hội thoại/booking/auth là HTTP + PostgreSQL thật; không coi đó là kiểm đủ luồng production hoặc responsive/browser thật. Chromium download bị 403 trong môi trường chạy; build/lint và functional DOM được ghi riêng trong AI-LOG.
- Client build được kiểm bằng `npm run build`; client/dist thuộc phần build/đóng gói của Tuấn, không đưa file generated ngoài phạm vi vào commit này.


## Kết quả xác nhận (11/12/2026)

- npm test: **68/68 PASS** (27 test mới, 41 test nền), Node 22.22.0/PostgreSQL 17.9, không skip.
- Contract --strict-values: **03 8/8**, **04 7/7**, **PATCH/receive 06 7/7** HTTP examples pass; xem giới hạn checker/accounts/settings ở trên.
- Client lint exit 0 (1 cảnh báo có sẵn), build thành công. Functional DOM với API/PostgreSQL thật và catalogue fixture: kiểm lịch/gợi ý/propose/agree/create/cancel/filter, request số người/current và 401 notice đều pass. Chưa kiểm Chromium/responsive thật.
- Sau apply patch, build client ở máy tích hợp:

```sh
cd client
npm ci --ignore-scripts
npm run lint
npm run build
```

## Bổ sung sửa ba lỗi hội thoại/booking — 13/12/2026

| Lỗi | Bản sửa | Bằng chứng mới |
|---|---|---|
| R2 chat đồng thời create gây deadlock FK users | conversations/repo.js dùng NO KEY UPDATE, giữ serialize theo khách và tương thích KEY SHARE của FK | server/test/R2-chat-booking-concurrency.test.js: agree 200, create 201, chat 200; đúng một booking và tin được lưu |
| R2 current hiển thị/gửi khác thread | List sắp theo tin mới nhất như current; client ghim thread đang xem khi gửi chat/request | server/test/R2-current-display.test.js và client/tests/pa4-current.test.mjs; proposal không đổi thứ tự tin, tab khác có tin mới vẫn gửi đúng thread đang thấy |
| R2/R3 form giữ gói/headcount cũ | SchedulePanel truyền gói đã gửi, StudioPage cập nhật request và khóa form theo thay đổi nguồn | client/tests/pa4-booking-package.test.mjs; Premium → Portrait → agree → create 201 đúng tiền; headcount mới với cùng proposal cập nhật được, refresh nguồn không đổi giữ draft |

Mỗi phần có commit docs/api và Changes trước commit test đỏ, sau đó commit code xanh. Test không đổi sau commit đỏ; xem ba mục ngày 13/12/2026 trong AI-LOG.md để đối chiếu kết quả và chỉ dẫn triển khai 18–20 trong brief.md.

Server npm test: 111/111; client DOM: 4/4. DOM dùng API/catalogue/PostgreSQL thật, không có catalogue fixture. Để chạy test UI: cài server và client bằng npm ci --ignore-scripts, đặt DATABASE_URL tới DB test riêng rồi chạy `cd client && npm run test:pa4` (test reset seed, không chạy cùng server npm test trên một DB). Node 22.13+ phù hợp jsdom 29; môi trường đã kiểm là Node 22.22.0/PostgreSQL 17.9.

Contract chạy seed/start lại trước từng file: 03 8/8, 04 7/7, 06 21/21 HTTP examples pass; checker --only vẫn exit 1 do inventory toàn README. Lint/build thành công, còn một cảnh báo resultFor cũ. Chưa kiểm browser/responsive thật; build lại client/dist khi tích hợp. Bổ sung này chỉ mô tả ba bản sửa hiện tại, không sửa lại lịch sử hoặc khẳng định quy trình cũ.
