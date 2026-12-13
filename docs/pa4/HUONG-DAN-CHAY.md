# Hướng dẫn chạy GradStudio PA#4 trên máy (Windows, PowerShell)

Dùng khi cần tự chạy và kiểm tra thủ công: PostgreSQL, test, seed, API, client, contract-check, e-mail nhắc lịch, VNPay. Mọi lệnh viết cho **PowerShell**, chạy từ **thư mục gốc repo** (`D:\gradstudio-pa2-repo`) trừ khi ghi khác. Tài liệu chính thức cho người chấm vẫn là `BACKEND.md`; file này là ghi chú làm việc của nhóm.

> Không bao giờ commit `server/.env` hay `marking.env`. Không dán mật khẩu DB, `JWT_SECRET`, `VNP_HASH_SECRET` vào chat, issue hay tài liệu.

---

## 0. Mỗi lần mở máy (tóm tắt)

```powershell
# 1. Bật Docker Desktop (nếu chưa bật) rồi PostgreSQL
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
docker start gradstudio-pg17

# 2. Seed và chạy API (cửa sổ 1)
cd server; npm run seed; npm start

# 3. Chạy client (cửa sổ 2)
cd client; npm run dev        # http://localhost:5173
```

Chạy test thì xem mục 3 (**dùng DB `gradstudio_test`**, không dùng DB dev).

---

## 1. Cài đặt một lần

### 1.1. Phần mềm

- **Node.js ≥ 22.9** (`node -v`). Máy chấm dùng Node 22.
- **Docker Desktop** cho PostgreSQL 17 (và Mailpit nếu cần thử e-mail).

### 1.2. PostgreSQL 17 trong Docker

Máy Tuấn đã có container `gradstudio-pg17` (user `gradstudio`, cổng `127.0.0.1:55432`, hai DB `gradstudio` và `gradstudio_test`). Máy khác tạo như sau, thay `<mật-khẩu-db>` bằng mật khẩu tự đặt:

```powershell
docker run -d --name gradstudio-pg17 `
  -e POSTGRES_USER=gradstudio -e POSTGRES_PASSWORD=<mật-khẩu-db> -e POSTGRES_DB=gradstudio `
  -p 127.0.0.1:55432:5432 postgres:17

# DB riêng cho test (npm test XÓA SẠCH DB nó chạy trên)
docker exec gradstudio-pg17 createdb -U gradstudio gradstudio_test

# Kiểm tra: phải thấy gradstudio và gradstudio_test
docker exec gradstudio-pg17 psql -U gradstudio -d gradstudio -Atc "select datname from pg_database where datname like 'gradstudio%'"
```

### 1.3. Mailpit (tùy chọn, để xem e-mail nhắc lịch)

```powershell
docker run -d --name gradstudio-mailpit -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit
# Hộp thư: http://localhost:8025   (SMTP: localhost:1025)
```

### 1.4. `server/.env`

```powershell
Copy-Item server\.env.example server\.env
# Sinh JWT_SECRET ngẫu nhiên, dán vào dòng JWT_SECRET=
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
notepad server\.env
```

Cần sửa trong `server/.env`:

| Biến | Giá trị |
|---|---|
| `DATABASE_URL` | `postgres://gradstudio:<mật-khẩu-db>@127.0.0.1:55432/gradstudio` (DB dev) |
| `JWT_SECRET` | chuỗi vừa sinh (thiếu thì server dừng kèm thông báo) |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL` | chép **nguyên** 4 dòng `VNP_*` từ `marking.env` (`VNP_URL` phải là `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`) |
| `SMTP_HOST`, `SMTP_PORT` | `localhost`, `1025` (Mailpit) |

Kiểm `server/.env` khớp `marking.env` mà **không in bí mật**:

```powershell
node -e "const fs=require('fs');const p=f=>Object.fromEntries(fs.readFileSync(f,'utf8').split(/\r?\n/).filter(l=>/^VNP_/.test(l)).map(l=>[l.split('=')[0],l.slice(l.indexOf('=')+1).trim()]));const a=p('server/.env'),b=p('marking.env');for(const k in b)console.log(k,a[k]===b[k]?'khop':'KHAC')"
git check-ignore server/.env marking.env   # phải in ra cả hai tên (nghĩa là git bỏ qua)
```

### 1.5. Cài thư viện

```powershell
cd server; npm ci --ignore-scripts; cd ..
cd client; npm ci --ignore-scripts; cd ..
```

---

## 2. PostgreSQL: bật, kết nối, xem dữ liệu

```powershell
docker start gradstudio-pg17
docker ps --filter name=gradstudio-pg17      # STATUS phải là "Up ..."
```

Mở `psql` trong container (không cần cài psql trên Windows):

```powershell
docker exec -it gradstudio-pg17 psql -U gradstudio -d gradstudio        # DB dev
docker exec -it gradstudio-pg17 psql -U gradstudio -d gradstudio_test   # DB test
```

Trong `psql`: `\dt` (liệt kê bảng), `\d bookings` (cột của bảng), `\q` (thoát). Câu hỏi hay dùng:

```sql
SELECT id, status, payment_status, total, deposit, remaining_due FROM bookings ORDER BY id;
SELECT id, booking_id, kind, amount, status, expires_at, received_late FROM payments ORDER BY created_at DESC LIMIT 10;
SELECT id, booking_id, staff_id, work, status FROM jobs ORDER BY booking_id, work;
SELECT id, booking_id, scheduled_at, email_status, superseded FROM reminders ORDER BY scheduled_at;
SELECT id, booking_id, title, storage_key FROM photos ORDER BY created_at;
SELECT id, email, role, active FROM users ORDER BY role, id;
SELECT * FROM settings;
```

Chạy một câu mà không vào `psql`:

```powershell
docker exec gradstudio-pg17 psql -U gradstudio -d gradstudio -c "SELECT id, status, payment_status FROM bookings ORDER BY id"
```

Muốn dùng DBeaver/pgAdmin: host `127.0.0.1`, cổng `55432`, user `gradstudio`, mật khẩu như trong `DATABASE_URL`.

---

## 3. Chạy test (trên DB `gradstudio_test`)

`npm test` **xóa sạch và seed lại** DB trong `DATABASE_URL`. Biến môi trường đặt trong PowerShell thắng giá trị trong `.env`, nên trỏ sang DB test trước khi chạy:

```powershell
cd server
$env:DATABASE_URL = 'postgres://gradstudio:<mật-khẩu-db>@127.0.0.1:55432/gradstudio_test'

npm test                                                       # toàn bộ (~1 phút), phải 0 fail
node --env-file-if-exists=.env --test --test-concurrency=1 test/S1-injection.test.js       # một file
node --env-file-if-exists=.env --test --test-concurrency=1 "test/S*.test.js"         # các file theo mã (S1, S2, S3, S5…)

Remove-Item Env:DATABASE_URL   # trả lại DB dev cho cửa sổ này
```

Không dùng `--test-name-pattern` trên cả thư mục: file nào không còn test được chọn có thể không đóng server phụ (SMTP giả) và lệnh treo. Lọc theo tên file như trên.

Đọc kết quả ở cuối: `ℹ tests …`, `ℹ pass …`, `ℹ fail 0`. Dòng `✖` là test đỏ, kèm `expected`/`actual`.

Sau mỗi lần trợ lý AI sửa code: `git diff -- server/test` phải rỗng (trừ test mình yêu cầu viết).

Kiểm bản sạch giống máy chấm (không đụng thư mục đang làm):

```powershell
git worktree add ..\gradstudio-clean HEAD
cd ..\gradstudio-clean\server
Copy-Item ..\..\gradstudio-pa2-repo\server\.env .env
npm ci --ignore-scripts
$env:DATABASE_URL = 'postgres://gradstudio:<mật-khẩu-db>@127.0.0.1:55432/gradstudio_test'; npm test; Remove-Item Env:DATABASE_URL
cd ..\..\gradstudio-pa2-repo
git worktree remove --force ..\gradstudio-clean
```

---

## 4. Seed và chạy API

```powershell
cd server
npm run seed     # "Seed xong: …" — chạy lại bao nhiêu lần cũng ra cùng trạng thái
npm start        # "GradStudio API listening on port 3001"; Ctrl+C để dừng
```

Kiểm nhanh ở cửa sổ khác:

```powershell
Invoke-RestMethod http://localhost:3001/api/catalogue | Select-Object -ExpandProperty packages | Format-Table id, name, price
```

**Seed lại trước mỗi lần kiểm thủ công** để mọi id (`GS-1024`, `photo-2`, `u-admin-2`…) giống ví dụ trong `docs/api/`.

---

## 5. Chạy client

| Cách | Lệnh (trong `client/`) | Địa chỉ | Khi nào dùng |
|---|---|---|---|
| Dev | `npm run dev` | http://localhost:5173 | Sửa giao diện, tự tải lại |
| Bản build | `npm run build; npm run preview` | http://localhost:4173 | Giống bản nộp; **bắt buộc khi thử cổng VNPay thật** vì `VNP_RETURN_URL` trỏ về cổng 4173 |

Cả hai chuyển `/api/...` sang `http://localhost:3001`, nên API (mục 4) phải đang chạy. Gặp `HTTP 502` trên trang nghĩa là API chưa chạy hoặc đã tắt.

Kiểm lint và build trước khi commit client: `npm run lint` (chỉ còn 1 cảnh báo cũ `resultFor`), `npm run build`.

### Tài khoản demo (sau `npm run seed`)

| Tên | Vai trò | E-mail | Mật khẩu |
|---|---|---|---|
| linh | Khách hàng (GS-1024 sau khi tạo) | linh@gradstudio.test | linh-demo |
| customer2 | Khách hàng có GS-1001/1002/1003 | customer2@gradstudio.test | customer2-demo |
| thao | Admin | thao@gradstudio.test | thao-demo |
| mai | Nhân viên (makeup) | mai@gradstudio.test | mai-demo |
| tuan | Nhân viên (chụp/chỉnh, được gán GS-1001) | tuan@gradstudio.test | tuan-demo |
| staff3 | Nhân viên Hà, không được gán GS-1024/GS-1001 | staff3@gradstudio.test | staff3-demo |
| superadmin | Superadmin | superadmin@gradstudio.test | superadmin-demo |

Bảng chính thức nằm ở `BACKEND.md` §3.

---

## 6. Gọi API bằng tay (PowerShell)

Lấy token rồi gọi endpoint:

```powershell
function Get-GsToken($name) {
  (Invoke-RestMethod -Method Post http://localhost:3001/api/auth/login -ContentType 'application/json' `
    -Body (@{ email = "$name@gradstudio.test"; password = "$name-demo" } | ConvertTo-Json)).token
}
$c2 = Get-GsToken customer2
Invoke-RestMethod http://localhost:3001/api/bookings/GS-1001 -Headers @{ Authorization = "Bearer $c2" } | ConvertTo-Json -Depth 5
```

Xem cả mã lỗi và thân lỗi (PowerShell 5.1 ném lỗi khi status ≥ 400, nên dùng `curl.exe`):

```powershell
curl.exe -i http://localhost:3001/api/bookings/GS-1001                          # 401 không token
curl.exe -i -H "Authorization: Bearer $c2" "http://localhost:3001/api/bookings/GS-1001%27%20OR%20%271%27%3D%271"   # 400 (S1)
curl.exe -i -H "Authorization: Bearer $(Get-GsToken linh)" http://localhost:3001/api/bookings/GS-1001                # 403 (S4)
curl.exe -i -H "Origin: http://attacker.example" http://localhost:3001/api/catalogue                                # không có Access-Control-Allow-Origin (S3)
```

Upload ảnh preview (S5) — `tuan` được gán GS-1001:

```powershell
$t = Get-GsToken tuan
curl.exe -i -H "Authorization: Bearer $t" -F title=Preview -F "file=@client/public/assets/images/ChanDung.jpg;filename=../../index.js" http://localhost:3001/api/bookings/GS-1001/photos/preview   # 201, photo-2
curl.exe -i -H "Authorization: Bearer $t" -F title=Bad -F "file=@docs/api/fixtures/html-named-photo.jpg;type=image/jpeg" http://localhost:3001/api/bookings/GS-1001/photos/preview          # 400
curl.exe -s -o NUL -D - -H "Authorization: Bearer $c2" http://localhost:3001/api/bookings/GS-1001/photos/photo-2/file   # 200 image/jpeg, nosniff
```

---

## 7. Contract-check (so API với ví dụ trong `docs/api/`)

Máy chấm seed lại trước **mỗi** file, nên làm giống vậy. Cần API đang chạy (mục 4):

```powershell
cd server; npm run seed; cd ..
node tools/contract-check.mjs --only 04-bookings.md
```

Dòng `PASS`/`FAIL <file>:<dòng>` là từng ví dụ. Khi dùng `--only`, các dòng `FAIL … endpoint has no example` chỉ là kiểm kê README (endpoint nằm ở file khác) và lệnh trả exit code 1 vì chúng — bỏ qua được. Chỉ xem lỗi thật:

```powershell
node tools/contract-check.mjs --only 04-bookings.md | Select-String "^FAIL [0-9a-z-]+\.md:"   # không in gì = mọi ví dụ của file đều PASS
``` Lặp lại (seed → check) cho `01-auth.md` … `07-payments.md`.

---

## 8. E-mail nhắc lịch (R9)

```powershell
docker start gradstudio-mailpit          # nếu đã tạo ở mục 1.3
cd server
npm run seed
npm run reminders    # gửi các nhắc đã đến hạn theo APP_NOW, rồi thoát
npm run reminders    # chạy lại: không gửi thêm thư nào
```

Mở http://localhost:8025 để xem thư (có mã booking, ngày giờ, phòng). Kiểm trong DB: `SELECT id, email_status, sent_at FROM reminders;`.

---

## 9. VNPay

### 9.1. Cổng sandbox thật

1. API chạy (`npm start`) và client **bản build** (`npm run build; npm run preview`, cổng 4173).
2. Đăng nhập `customer2` ở http://localhost:4173 → mở booking `GS-1003` (đang chờ cọc) → bấm thanh toán cọc.
3. Trên trang VNPay chọn ngân hàng **NCB**, thẻ `9704198526191432198`, tên `NGUYEN VAN A`, ngày phát hành `07/15`, OTP `123456` (kiểm lại trên trang cổng vì có thể đổi).
4. VNPay chuyển về `http://localhost:4173/thanh-toan/ket-qua?vnp_…`; trang gọi `confirm`, booking thành `Đã đặt lịch`.

Hiện (13/12) nút cọc trên `BookingPage` còn chờ Phúc sửa; thử cổng thật sau khi bản sửa được push.

### 9.2. Giả lập kết quả trả về (không cần cổng)

Hữu ích để kiểm `confirm`, gửi trùng, sai chữ ký. Script ký bằng `VNP_HASH_SECRET` trong `server/.env` (không in khóa):

```powershell
cd server; npm run seed
$c2 = (Invoke-RestMethod -Method Post http://localhost:3001/api/auth/login -ContentType 'application/json' -Body '{"email":"customer2@gradstudio.test","password":"customer2-demo"}').token
$pay = Invoke-RestMethod -Method Post http://localhost:3001/api/bookings/GS-1003/deposit/payment -Headers @{ Authorization = "Bearer $c2" } -ContentType 'application/json' -Body '{}'
$env:GS_PAYMENT = $pay | ConvertTo-Json -Compress
$body = @'
import { buildSignedReturnParams } from './test/helpers/vnpay.js'
const p = JSON.parse(process.env.GS_PAYMENT)
console.log(JSON.stringify({ params: buildSignedReturnParams({ paymentId: p.paymentId, bookingId: 'GS-1003', kind: 'deposit', amount: p.amount }) }))
'@ | node --env-file=.env --input-type=module -
Invoke-RestMethod -Method Post http://localhost:3001/api/bookings/GS-1003/payments/confirm -Headers @{ Authorization = "Bearer $c2" } -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 4
Remove-Item Env:GS_PAYMENT
```

Kết quả đúng: `"result": "success"`, booking `Đã đặt lịch` / `Đã cọc 30%`. Gửi lại đúng `$body` lần nữa: vẫn thành công nhưng không áp hai lần (R8).

---

## 10. Tắt mọi thứ

```powershell
# Ctrl+C trong cửa sổ npm start / npm run dev / npm run preview
docker stop gradstudio-pg17 gradstudio-mailpit
```

---

## 11. Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:55432`, test hàng loạt lỗi kết nối | Docker hoặc container chưa chạy | Bật Docker Desktop, `docker start gradstudio-pg17` |
| `failed to connect to the docker API … dockerDesktopLinuxEngine` | Docker Desktop chưa bật | `Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"`, đợi ~30 giây |
| Server dừng ngay, báo thiếu `JWT_SECRET` | `server/.env` thiếu biến | Mục 1.4 |
| `EADDRINUSE :3001` | Đã có API khác đang chạy | Tắt cửa sổ cũ; hoặc `Get-NetTCPConnection -LocalPort 3001 \| Select OwningProcess` rồi `Stop-Process -Id <pid>` (chỉ tiến trình của mình) |
| Trang báo `HTTP 502` | API (cổng 3001) chưa chạy hoặc đã tắt | Mục 4 |
| `confirm` trả `INVALID_SIGNATURE` | `server/.env` thiếu/sai `VNP_TMN_CODE`, `VNP_HASH_SECRET` | Chép 4 dòng `VNP_*` từ `marking.env`, khởi động lại API |
| Dữ liệu dev biến mất sau khi chạy test | `npm test` chạy trên DB dev | Luôn đặt `$env:DATABASE_URL` sang `gradstudio_test` (mục 3), rồi `npm run seed` lại DB dev |
| Contract-check sai id (`GS-1025` thay vì `GS-1024`) | Chưa seed lại | `npm run seed` trước mỗi file |
| Ảnh upload không hiện, request `/file` trả 401 | Dùng `<img src="/api/...">` | Dùng component `AuthImage` |
| API dev tự thoát với mã `3221226505` | Đã gặp một lần (13/12), chưa tái hiện | Chạy lại `npm start`; nếu lặp lại thì ghi lại các bước vừa làm và báo nhóm |
