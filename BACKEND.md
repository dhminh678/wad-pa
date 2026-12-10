# BACKEND.md — GradStudio PA#4 (Back end in Express)

> Bản đang viết. Mục 1–3 dùng được ngay (Ngày 1); các mục còn lại Tuấn ghép từ `docs/pa4/fragments/*.md` ở Ngày 6–7 (PhanCongPA4 T12).

## 1. Team

| Họ tên | MSSV |
|---|---|
| Nguyễn Anh Tuấn | 23120184 |
| Lê Công Phúc | 23120330 |
| Đặng Hồng Minh | 24120090 |

## 2. How to run it

Database: **PostgreSQL 17** (any empty database reachable through `DATABASE_URL`). Node.js 22.

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env      # set DATABASE_URL (empty database) and a long random JWT_SECRET
npm run seed              # drop + create the schema, load the demo data (same state every time)
npm start                 # http://localhost:3001/api
npm test                  # offline; WIPES and reseeds the database in DATABASE_URL — use an empty test database
```

Variables (`server/.env.example`; only `server/src/config.js` reads them):

| Variable | Meaning |
|---|---|
| `PORT` | HTTP port (3001); the server listens on every interface |
| `DATABASE_URL` | The only way the server finds PostgreSQL |
| `JWT_SECRET` | Required, no default; without it the server stops with a message |
| `JWT_EXPIRES_IN` | Token lifetime, at most 24h (`8h`) |
| `BCRYPT_ROUNDS` | bcryptjs cost factor (10; tests use 4) |
| `CORS_ORIGIN` | Empty = no CORS header at all; otherwise one exact origin, never `*` |
| `UPLOAD_DIR` | Folder for uploaded previews, relative to `server/`, outside `server/src/` (`../uploads`) |
| `MAX_UPLOAD_BYTES` | Upload size limit (10 MB) |
| `APP_NOW` | "Today" for due reminders only (`2026-10-23T14:00:00+07:00`) |
| `PAYMENT_TTL_MINUTES` | Minutes a started payment stays valid (15) |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET` | VNPay sandbox credentials (from `marking.env`) |
| `VNP_URL` | VNPay sandbox payment page |
| `VNP_RETURN_URL` | Return page of the front end (`http://localhost:4173/thanh-toan/ket-qua`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | SMTP for reminder e-mails (Mailpit when marking) |
| `STUDIO_NAME`, `STUDIO_ADDRESS` | Studio name and address in reminder e-mails |
| `REMINDER_INTERVAL_SECONDS` | 0 = only `npm run reminders`; > 0 = the server also sends due reminders every N seconds |

## 3. Demo accounts

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| linh | Customer — Nguyễn Thùy Linh, the brief's example | linh@gradstudio.test | linh-demo |
| customer2 | Customer — Trần Minh Khang, owns GS-1001, GS-1002, GS-1003 | customer2@gradstudio.test | customer2-demo |
| thao | Admin — Thảo | thao@gradstudio.test | thao-demo |
| mai | Staff — make-up artist Mai, busy 08:00–12:00 on 24/10/2026 | mai@gradstudio.test | mai-demo |
| tuan | Staff — photographer/editor Tuấn of GS-1024 | tuan@gradstudio.test | tuan-demo |
| staff3 | Staff — photographer/editor Hà, not assigned to GS-1024 | staff3@gradstudio.test | staff3-demo |
| superadmin | Superadmin | superadmin@gradstudio.test | superadmin-demo |

## 4. Data model

_Ngày 6: ghép từ fragments. Schema: `server/src/db/schema.sql`._

## 5. Rules and checks

_Ngày 6: một hàng cho mỗi R1–R9 và S1–S5 (file thực thi, tên test, request mẫu)._

## 6. Uploads

_Ngày 3 (T6)._

## 7. Sign-in

_Ngày 2 (T4)._

## 8. Payments and reminders

_Phúc — fragment `docs/pa4/fragments/phuc.md`._

## 9. Product owner decisions

_Ngày 6: dẫn link các bài PO (B1–B9) theo `docs/pa4/ThongNhatKyThuatPA4.md` §0.2._

## 10. Not done

_Ngày 6–7._
