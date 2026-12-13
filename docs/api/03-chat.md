# Hội thoại và kiểm tra lịch — PA#4

## Contract

`GET /api/conversations` — customer chỉ thấy hội thoại của mình; admin thấy tất cả. `?status=` chấp nhận `Chưa trả lời`, `Đang tư vấn`, `Đã chốt lịch`, `Hoàn thành`; giá trị/trường query khác → `400`. Sắp giảm dần theo thời điểm tin nhắn mới nhất của mỗi hội thoại; chỉ dùng updated_at nếu chưa có tin, tie-break bằng id tăng dần. Cùng tiêu chí với định tuyến current; gửi đề xuất/agree không làm hội thoại có tin cũ nhảy lên trước hội thoại có tin mới hơn. Mỗi item có `id,customerId,customerName,status,date,request,messages,proposal,proposals,canCreateBooking,createBookingBlockedReason,bookingId`. `proposal` là đề xuất mới nhất hoặc null; `proposals` giữ cả lịch sử `superseded`. Proposal có `proposalId,status,date,makeup,shoot,room,makeupArtist,photographer`; makeup không có trả `""`/artist null.

`POST /api/conversations/:id/messages` — customer/admin; body `{text}` trim, 1–2000 ký tự. Trả `200 {id,conversationId,text,sender}`. Admin gửi lần đầu → `Đang tư vấn`; không hạ trạng thái đã chốt/hoàn thành. Khách gửi vào hội thoại hoàn thành sẽ mở mới. Chỉ customer dùng `:id=current`: ưu tiên hội thoại chưa có booking và chưa hoàn thành, rồi chat nối vào hội thoại chưa hoàn thành có tin mới nhất; không có thì tạo mới. ID cụ thể của người khác → `403`, không tồn tại → `404`.

`POST /api/conversations/:id/request` — customer; body `{shootType,preferredDate,preferredTime,extras?,packageId?,headcount?}`. Ngày thật YYYY-MM-DD, giờ HH:MM, extras chỉ `Makeup`/`Thuê trang phục`, không trùng. Package id phải tồn tại; gói theo người yêu cầu headcount nguyên 1–60. Có thể bỏ packageId cho client cũ; lúc đó Admin phải chọn gói/thời lượng trước tạo booking. Giờ mong muốn không bị giới hạn bởi giờ mở cửa. Nếu đã có proposal, kiểm tài nguyên đã tư vấn; hội thoại mới lấy nhân sự có kỹ năng theo thứ tự tên/id. Trùng người → `409` và không lưu. Hợp lệ → `201 {requestId,conversationId,...request,status}`, lưu request và thêm tin tóm tắt. Khách gửi yêu cầu mới vào hội thoại đã có booking/hoàn thành → mở mới. `current` ưu tiên hội thoại chưa có booking. Khác ngày/giờ/gói hoặc thêm Makeup sẽ supersede proposal hiện hành, về `Đang tư vấn`, khóa tạo booking với lý do `Khách đã gửi yêu cầu đổi giờ`. Chỉ thêm trang phục giữ đề xuất đã đồng ý.

`POST /api/conversations/:id/proposal` — admin; body `{date?,makeup?,shoot,room,makeupArtist?,photographer?,packageId?}`. Date mặc định ngày request/hội thoại; tên nhân sự mặc định từ proposal hiện tại, nếu chưa có thì chọn nhân sự có kỹ năng theo thứ tự tên/id. Khoảng giờ dùng en dash; makeup có thì phải kết thúc trước hoặc đúng giờ chụp. Khi đã xác định gói, độ dài chụp và nhu cầu makeup phải đúng gói/request. Kiểm nhân sự/phòng và giờ mở cửa trước lưu. Đã có booking → `409`; supersede proposal cũ, tạo ID mới (`proposal-linh-2`, `-3`…), trạng thái `pending`, hội thoại `Đang tư vấn`. Trả `200` proposal mới; không sửa/xóa lịch sử. Nếu gửi packageId, request.packageId của hội thoại được cập nhật theo gói đã tư vấn; response proposal giữ nguyên shape, client dùng packageId vừa gửi để cập nhật form hoặc đọc lại GET conversations.

`POST /api/conversations/:id/agree` — chủ hội thoại; body `{proposalId,decision:'agree'|'decline'}`. Chỉ proposal mới nhất đang pending và hội thoại chưa có booking; proposal cũ/đã trả lời → `409`, id không tồn tại/không thuộc hội thoại → `404`. Agree → `Đã chốt lịch`, proposal agreed; decline → `Đang tư vấn`, proposal declined. Trả `{status,decision,proposalId,proposalStatus}`.

`POST /api/clash-check` — admin. Body cũ `{date,time,room,staff,packageId?}`: time là HH:MM hoặc HH:MM–HH:MM, staff là mảng tên duy nhất. Point kiểm một phút tại thời điểm xin; range kiểm cả khoảng cho mọi người/phòng. Hoặc body chi tiết `{date,makeup?,shoot,room,makeupArtist?,photographer,packageId?}` dùng các khoảng riêng. Không trộn hai dạng. PackageId tùy chọn chỉ định độ dài chụp cho gợi ý (mặc định 2 giờ). Tài nguyên không tồn tại/sai kỹ năng → `400`. Chỉ booking `Đã đặt lịch`/`Hoàn thành` chặn; phòng chỉ trong giờ chụp, chỉnh ảnh không chặn, khoảng nửa mở; booking không makeup không kiểm makeup. `200 {hasClash,reason,suggestions}`; ngoài giờ mở cửa là hasClash true. Lý do gọi tên tài nguyên và khoảng bận. Gợi ý giữ đúng người/phòng, ứng viên đầu là cuối khoảng chặn +60 phút làm tròn lên giờ chẵn, tối đa 3 phương án trống đúng giờ mở cửa; makeup 1 giờ rồi chụp đúng thời lượng gói. `checkSlot` dùng bởi payments chỉ kiểm tài nguyên, không áp giờ mở cửa mới vào booking cũ.

Mọi body strict, query của POST phải rỗng. Thứ tự lỗi TN §1.4: token → role → định dạng id → tồn tại → ownership → body/query → nghiệp vụ. Ghi trong transaction; khóa theo khách khi định tuyến `current`, khóa hội thoại khi gửi/agree/propose để không có hai proposal hiệu lực.

## Examples (seed mới, độc lập)

```http
POST /api/auth/login
Content-Type: application/json

{"email":"thao@gradstudio.test","password":"thao-demo"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":…,...}
```

```http
GET /api/conversations
Authorization: Bearer {{token:thao}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[{"id":…,"canCreateBooking":false,"createBookingBlockedReason":…,...}],...}
```

```http
POST /api/clash-check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","time":"09:00","room":"Phòng B","staff":["Mai","Tuấn"]}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash":true,"reason":…,"suggestions":[{"makeup":"13:00–14:00","makeupArtist":"Mai","shoot":"14:00–16:00","photographer":"Tuấn","room":"Phòng B"},...]}
```

```http
POST /api/conversations/conv-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text":"Mình muốn chốt lịch chiều 24/10."}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"msg-2","conversationId":"conv-linh","text":"Mình muốn chốt lịch chiều 24/10.","sender":"customer"}
```

```http
POST /api/conversations/conv-linh/proposal
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","makeup":"13:00–14:00","shoot":"14:00–16:00","room":"Phòng B","makeupArtist":"Mai","photographer":"Tuấn"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposalId":"proposal-linh-2","status":"pending","makeup":"13:00–14:00","shoot":"14:00–16:00","room":"Phòng B",...}
```

```http
POST /api/conversations/conv-linh/agree
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"proposalId":"proposal-linh","decision":"agree"}
```
```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":…}}
```

```http
POST /api/conversations/conv-linh/agree
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"proposalId":"proposal-linh-2","decision":"agree"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"Đã chốt lịch","decision":"agree","proposalId":"proposal-linh-2","proposalStatus":"agreed"}
```

```http
POST /api/conversations/current/request
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"shootType":"Chân dung/CV","packageId":"pkg-portrait-basic","preferredDate":"2026-10-27","preferredTime":"09:00","extras":[]}
```
```http
HTTP/1.1 201 Created
Content-Type: application/json

{"conversationId":"conv-100","status":"Chưa trả lời",...}
```

## Changes

- 2026-12-13 (R2/R3): Làm rõ request.packageId đổi cùng đề xuất có packageId, proposal response không thêm field. Form tạo booking và form đề xuất phải đồng bộ gói/số người từ dữ liệu mới; cập nhật hội thoại không đổi request thì giữ giá trị người dùng đang nhập.

- 2026-12-13 (R2/current): Làm rõ thứ tự GET theo tin nhắn mới nhất như định tuyến current, không theo cập nhật proposal. Client ghim id hội thoại đang hiển thị khi gửi chat/yêu cầu để dữ liệu mới ở thread khác không đổi đích gửi âm thầm; khi chưa có hội thoại vẫn gửi current. Không thêm trường JSON.

- 2026-12-13 (R2): Chat hợp lệ gửi đồng thời với tạo booking trên cùng hội thoại phải được lưu thành công; không trả 500 do tranh chấp khóa. Giữ định tuyến theo khách và kiểm quyền hiện có, không mở thêm thread khi hai tin đầu đến đồng thời. Không đổi body/response.

- 2026-12-10 (PA#4, Minh): Contract-first cho định tuyến current/ID cụ thể, ownership, superseded, ID proposal tăng dần, request package/headcount, cờ khóa tạo booking, giờ mở cửa, kiểm lịch riêng từng tài nguyên và gợi ý TN §2.2–2.3. Các ví dụ tự chạy trên seed mới và có login example cho checker; không dùng payment gateway để sắp xếp trạng thái.
