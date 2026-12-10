# Catalogue

## List catalogue

**GET** `/api/catalogue`

This endpoint is public (no token needed). The catalogue comes from the database seed (`npm run seed`).

Fields:

| Field | Meaning |
|---|---|
| `services[]` | `id`, `name`, `fromPrice` — the lowest package price of the service (per person for a class yearbook) |
| `packages[]` | `id`, `serviceId`, `name`, `shootHours`, `editedPhotos`, `price`, `pricing`, `minHeadcount`, `maxHeadcount`, `includesMakeup` |
| `packages[].pricing` | `fixed`: the booking total is `price`. `per_person`: `price` is the price per person and the booking total is `price × headcount` |
| `packages[].minHeadcount`, `maxHeadcount` | Allowed headcount for `per_person` packages (1–60); `null` for `fixed` packages |
| `packages[].editedPhotos` | Number of photos the customer may choose for editing (R5); it does not grow with the headcount |
| `extras[]` | `id`, `name`, `price`. Extras have **no price of their own** (`price` is always `0`); they are only recorded on the booking |
| `photos[]` | Sample photos: `id`, `alt`, `url` (a static image of the front end) |
| `reviews[]` | `id`, `customerName`, `rating` (1–5), `comment` |

```http
GET /api/catalogue
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "services":[
    {"id":"svc-yearbook","name":"Kỷ yếu lớp","fromPrice":350000},
    {"id":"svc-graduation","name":"Tốt nghiệp","fromPrice":1800000},
    {"id":"svc-portrait","name":"Chân dung/CV","fromPrice":690000}
  ],
  "packages":[
    {"id":"pkg-premium","serviceId":"svc-graduation","name":"Gói Tốt nghiệp Premium","shootHours":2,"editedPhotos":30,"price":1800000,"pricing":"fixed","minHeadcount":null,"maxHeadcount":null,"includesMakeup":true},
    {"id":"pkg-graduation-group","serviceId":"svc-graduation","name":"Gói Tốt nghiệp Nhóm","shootHours":3,"editedPhotos":45,"price":2600000,"pricing":"fixed","minHeadcount":null,"maxHeadcount":null,"includesMakeup":false},
    {"id":"pkg-yearbook-class","serviceId":"svc-yearbook","name":"Gói Kỷ yếu lớp","shootHours":3,"editedPhotos":40,"price":350000,"pricing":"per_person","minHeadcount":1,"maxHeadcount":60,"includesMakeup":false},
    {"id":"pkg-yearbook-plus","serviceId":"svc-yearbook","name":"Gói Kỷ yếu lớp Plus","shootHours":4,"editedPhotos":60,"price":450000,"pricing":"per_person","minHeadcount":1,"maxHeadcount":60,"includesMakeup":false},
    {"id":"pkg-portrait-basic","serviceId":"svc-portrait","name":"Gói Chân dung Cơ bản","shootHours":1,"editedPhotos":8,"price":690000,"pricing":"fixed","minHeadcount":null,"maxHeadcount":null,"includesMakeup":false},
    {"id":"pkg-portrait-cv","serviceId":"svc-portrait","name":"Gói CV Chuyên nghiệp","shootHours":1.5,"editedPhotos":12,"price":990000,"pricing":"fixed","minHeadcount":null,"maxHeadcount":null,"includesMakeup":false}
  ],
  "extras":[
    {"id":"extra-makeup","name":"Makeup","price":0},
    {"id":"extra-costume","name":"Thuê trang phục","price":0}
  ],
  "photos":[
    {"id":"sample-graduation","alt":"Ảnh minh họa chụp tốt nghiệp","url":"/assets/images/TotNghiep.jpg"},
    {"id":"sample-yearbook","alt":"Ảnh minh họa chụp kỷ yếu lớp","url":"/assets/images/KyYeu.jpg"},
    {"id":"sample-portrait","alt":"Ảnh minh họa chụp chân dung/CV","url":"/assets/images/ChanDung.jpg"}
  ],
  "reviews":[
    {"id":"review-1","customerName":"Khách hàng","rating":5,"comment":"Tư vấn rõ ràng"},
    {"id":"review-2","customerName":"Lớp 12A3","rating":5,"comment":"Lịch chụp kỷ yếu được sắp xếp gọn, ảnh giao đúng hẹn"},
    {"id":"review-3","customerName":"Khách hàng chân dung","rating":4,"comment":"Chụp nhanh, ảnh CV chỉnh tự nhiên"}
  ]
}
```

- `500` server unavailable (generic body, no stack trace).

## Changes

- 2026-11-23: Initial catalogue contract created for PA#3.
- 2026-12-10 (PA#4): The catalogue is served from the database seed: 6 packages, at least one per service (PO B2.4, B3.1; the packages other than `pkg-premium` are a team decision, TN §2.5).
- 2026-12-10 (PA#4): Packages gain `serviceId`, `pricing` (`fixed` | `per_person`), `minHeadcount`, `maxHeadcount` (1–60 for `per_person`, otherwise `null`) and `includesMakeup`; `price` keeps its name (per person for `per_person`).
- 2026-12-10 (PA#4): Extras have no price of their own (PO B1.6, B6.2): Makeup and Thuê trang phục, `price: 0`; the booking price is the package price.
- 2026-12-10 (PA#4): Sample photos gain `url` and use their own ids (`sample-…`) so they never collide with booking preview ids (`photo-…`).
