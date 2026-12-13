# Bookings and Payments

## Booking response

The booking endpoints return these shared fields:

| Field | Type | Meaning |
|---|---|---|
| `status` | string | `Chờ cọc 30%`, `Đã đặt lịch`, `Hoàn thành`, or `Đã hủy` |
| `paymentStatus` | string | Deposit/full-payment state |
| `remaining` | number | Amount currently due |
| `maxEditedPhotos` | integer | Maximum photos included by the package |
| `previewPhotos` | array | Preview image metadata available to the customer |
| `selectedPhotoIds` | string array | Photo IDs chosen by the customer |
| `finalFileLink` | string | Final delivery link; empty until the Admin adds it |
| `reminders` | array | Reminder schedule and mock email state |
| `payments` | array | `{id,kind,amount,status,expiresAt}` in creation order; Admin entries additionally include `receivedLate` and nullable `receivedAt` |
| `pendingPayment` | object or null | Only present for the booking's customer: `{paymentId,kind,amount,expiresAt,gatewayUrl}` for an unexpired pending payment, otherwise `null` |
| `depositReceived` | boolean | True for `Đã nhận cọc, chờ đổi giờ`, `Đã cọc 30%`, or `Đã thanh toán đủ`; late receipts do not count |
| `slotNotice` | string | `Đã nhận cọc <deposit formatted in VND>đ nhưng lịch vừa bị trùng, studio sẽ liên hệ đổi giờ.` only while `paymentStatus` is `Đã nhận cọc, chờ đổi giờ`; otherwise `""` |
| `lateReceived` | array | Only present for Admin: `{paymentId,kind,amount,receivedAt}`; money received after expiry is handled outside the system and does not reduce `remaining` |

Payment dates use studio ISO time (`+07:00`); `expiresAt` and `receivedAt` may be `null` when absent. `remaining` is persisted as `0` after verified full payment. Completing a booking also completes its linked conversation in the caller's transaction; cancellation leaves the conversation unchanged.

Integration: `payments.repo.listForBooking(db, bookingId, { viewer })` continues to return the **payments array**, not a summary object. `bookings.view.toView` uses `getPendingForBooking` only for the owner (`viewer.role === 'customer' && viewer.id === row.customer_id`) and `listLateForBooking` only for Admin. It derives `depositReceived` and `slotNotice` from the booking's server-owned `payment_status`; the helpers do not authorize access to a booking, so routes must check access first. Expired pending payments are lazily marked failed when reading the payment list.

Each reminder contains `id`, `title`, `scheduledAt`, `channel`, `recipient`, and `emailStatus`. The mock data is illustrative; it does not send an actual email.

## Create/list/get bookings

`POST /api/bookings` (admin): `{conversationId,customerId,packageId,agreedMakeup?,agreedShoot,room,headcount?,makeupArtist?,photographer?,editor?}`. Null/omitted makeup cho gói không makeup; tên staff mặc định từ proposal đã agreed, editor mặc định photographer. Có makeup khi gói gồm makeup hoặc request có extra Makeup. Package theo người yêu cầu headcount nguyên trong giới hạn gói; fixed trả headcount/unitPrice null. Giá/cọc/còn lại chỉ tính từ gói qua money.js, extras giá 0. Trường tiền → 400. Schedule (gồm nhân sự/date/phòng) phải khớp proposal mới nhất đã agreed; trạng thái chưa agreed, superseded, hội thoại đã có booking (kể cả đã hủy), trùng hoặc ngoài giờ → 409. CustomerId sai chủ hội thoại/thiếu dữ liệu hoặc thời lượng chụp sai gói → 400. Customer/package/staff/room không tồn tại hoặc sai kỹ năng → 400. Tạo trong transaction + khóa lịch và hội thoại; 201 booking `Chờ cọc 30%`, không giữ chỗ, không có việc/nhắc/ảnh tự sinh. Gói và đơn giá khóa theo giá tại thời điểm tạo; không sửa nhân sự/extras/headcount sau đó.

`GET /api/bookings` (customer/admin): `{items:[booking]}`; SQL lọc customer_id từ token, Admin thấy tất cả. Query `status` thuộc 4 trạng thái và `sort=date|-date` (mặc định date), tie-break bằng id; input lạ → 400. `GET /api/bookings/:id`: 404 nếu không tồn tại, 403 nếu khách khác. POST/GET cụ thể không có query. Body POST strict, định dạng id được kiểm trước DB. Mỗi booking có thêm `headcount,unitPrice,assignments:{makeupArtist,photographer,editor},extras,photoStatus,editStatus,rescheduleBlockedReason,cancelBlockedReason,finalLinkBlockedReason` bên cạnh các trường đã có. `unitPrice` = total/headcount cho per_person, không lấy giá catalogue có thể thay đổi. Các lý do khóa là chuỗi rỗng khi được phép; endpoint vẫn tự kiểm lại trong transaction.

## Examples (seed mới)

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
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B"}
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

{"proposalId":"proposal-linh","decision":"agree"}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"Đã chốt lịch","decision":"agree","proposalId":"proposal-linh","proposalStatus":"agreed"}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"conv-linh","customerId":"u-linh","packageId":"pkg-premium","agreedMakeup":"13:00–14:00","agreedShoot":"14:00–16:00","room":"Phòng B"}
```
```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"GS-1024","status":"Chờ cọc 30%","paymentStatus":"Chờ cọc","total":1800000,"deposit":540000,"remaining":1260000,"previewPhotos":[],"reminders":[],"payments":[],...}
```

```http
GET /api/bookings?status=Chờ%20cọc%2030%25&sort=-date
Authorization: Bearer {{token:linh}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[{"id":"GS-1024","assignments":{"makeupArtist":"Mai","photographer":"Tuấn","editor":"Tuấn"},...}]}
```

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:customer2}}
```
```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}
```

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1024","pendingPayment":null,"depositReceived":false,"slotNotice":"",...}
```

## Changes

- 2026-12-13 (R2/R3 client): Sau khi Admin đổi gói bằng proposal và khách agree, form POST booking phải dùng gói đã tư vấn, không giữ gói cũ gây 409. Nếu GET hội thoại trả packageId/headcount mới dù proposalId không đổi, form đồng bộ lại; không thay đổi quy tắc tiền/validation phía server.

- 2026-12-13 (R2): Tạo booking từ đề xuất agreed đồng thời với chat của chủ hội thoại phải trả 201 cho booking và 200 cho chat; mỗi dữ liệu được lưu đúng một lần. Không đổi kiểm agreement, ownership, giá hoặc giữ chỗ sau cọc.

- 2026-12-10 (PA#4, Minh): Contract-first cho R2/R3, lọc SQL/whitelist sort, quyền chủ sở hữu, assignment/headcount/đơn giá khóa, các lý do khóa; tạo trước cọc không sinh ảnh/việc/nhắc. Ví dụ standalone tự agree proposal seed trước create. Luồng payment/selection/receive chỉ còn ở 07-payments.md, PATCH ở 06-admin.md. Giữ nguyên giao diện payment view và setState đã bàn giao.
