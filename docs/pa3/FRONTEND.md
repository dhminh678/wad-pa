# GradStudio Frontend

> **LƯU TRỮ PA#3.** File này là `FRONTEND.md` nộp cho PA#3, được dời từ thư mục gốc ngày 10/12/2026 (PA#4). Tài khoản demo, cách chạy server và trạng thái hiện hành nằm trong [`BACKEND.md`](../../BACKEND.md) và [`README.md`](../../README.md) ở gốc. Phần route và chế độ mock bên dưới vẫn đúng cho `client/` khi chạy với `mock/server.mjs`.

## 1. Team

- Nguyễn Anh Tuấn — 23120184
- Lê Công Phúc — 23120330
- Đặng Hồng Minh — 24120090

## 2. How to run

Open PowerShell in the repository root. Start the mock server in terminal 1:

```powershell
node mock/server.mjs
```

In terminal 2, start Vite:

```powershell
cd client
npm ci
npm run dev
```

Build and preview:

```powershell
cd client
npm run build
npx vite preview
```

### Mock server modes

The mock server reads `MOCK_MODE` at startup. Stop it with `Ctrl+C` before changing the mode, then run one of these commands from the repository root:

```powershell
$env:MOCK_MODE = 'normal'
node mock/server.mjs
```

```powershell
$env:MOCK_MODE = 'slow'
node mock/server.mjs
```

```powershell
$env:MOCK_MODE = 'error'
node mock/server.mjs
```

```powershell
$env:MOCK_MODE = 'empty'
node mock/server.mjs
```

`normal` delays responses by about 150 ms; `slow` delays them by 2 seconds; `error` returns HTTP 500 for requests except sign-in; `empty` returns empty arrays for list data. The default port is `3001`; override it with `$env:PORT = '3002'` before starting the server.

## 3. Demo accounts

The application uses **5 demo accounts** across **4 sign-in roles** (`customer`, `admin`, `staff`, `superadmin`); `mai` and `tuan` share the `staff` role.

| Name in examples | Role | E-mail or user name | Password |
|---|---|---|---|
| linh | Customer | linh@gradstudio.test | linh-demo |
| thao | Admin | thao@gradstudio.test | thao-demo |
| mai | Staff — Makeup | mai@gradstudio.test | mai-demo |
| tuan | Staff — Photographer | tuan@gradstudio.test | tuan-demo |
| superadmin | Superadmin | superadmin@gradstudio.test | superadmin-demo |

## 4. Routes

The routes below are declared in `client/src/App.jsx`; protected routes require the role listed in the table.

| Route | Role | PA#3 steps | API calls | Status |
|---|---|---|---|---|
| `/` | Visitor, Customer | G1, G3, G6-Customer | `GET /api/catalogue`, `/api/conversations`, `/api/conversations/:id/messages`, `/api/conversations/:id/request`, `/api/conversations/:id/agree` | Catalogue and `CustomerChatSection` are integrated. Visitors can view the sample conversation; customers can use the chat/request/proposal response flow. |
| `/login` | Visitor and signed-in users | G2 | `POST /api/auth/login`, `POST /api/auth/logout` | Login, role landing, session persistence and logout are implemented. |
| `/studio` | Admin | G4–G6, G10 | `GET /api/conversations`, `GET /api/bookings`, `GET /api/catalogue`, `POST /api/conversations/:id/messages`, `POST /api/clash-check`, `POST /api/conversations/:id/proposal`, `POST /api/bookings`, `PATCH /api/bookings/:id` | `StudioPage.jsx` is imported by `App.jsx` and protected for Admin. Page and booking data loaded in the integration check. |
| `/bookings/:id` | Customer | G7, G9 | `/api/bookings/:id`, `/api/bookings/:id/deposit/payment`, `/api/bookings/:id/payments/remaining`, `/api/bookings/:id/receive` | `BookingPage.jsx` is imported and protected for Customer. Booking details, timeline, reminders, preview selection and payment states are connected to the mock API. |
| `/payments/test/:id` | Customer | G7, G9 test payment | `POST /api/bookings/:id/payments/confirm` | `TestPaymentPage.jsx` is imported and protected for Customer; it requires the query parameters returned when a test payment session is created. |
| `/staff` | Staff | G8 (jobs exist after G7) | `GET /api/staff/jobs`, `PATCH /api/staff/jobs/:id`, `POST /api/bookings/:id/photos/preview` | `StaffPage.jsx` is imported and protected for Staff. With the sample booking still awaiting its deposit, the page correctly shows no assigned work. |
| `/superadmin` | Superadmin | G11 | `GET/POST /api/admin/accounts`, `GET/PUT /api/admin/settings` | Implemented: lists and creates Admin accounts, loads and updates system settings with field validation and retry/error states. |

`AuthContext` keeps the signed-in user and token in `sessionStorage`. The shared API client attaches `Authorization: Bearer <token>` when a protected request uses the context request helper. The public catalogue request uses the relative path `/api/catalogue` without a token.

## 5. Product owner decisions

No separate product-owner decision post is stored in the repository.

Team choice, not a product-owner decision (to be confirmed by the team): cancelling keeps the booking status and adds `cancelled: true`, so no new status name is introduced. See `docs/api/06-admin.md`.

## 6. Libraries

- React 19 — UI component model.
- React Router — browser routes and direct navigation.
- Vite — development and production build.
- Plain CSS — reuse of the PA#2 responsive design without an extra CSS framework.

## 7. Integration notes and remaining mock gaps

- On 30/11/2026, an isolated-mock cross-role flow passed: Customer agreed to the proposed time and confirmed a simulated deposit; Staff saw and updated the assigned job; Customer selected the existing preview and confirmed the simulated remaining payment; Admin saved the final-file link; Customer received the photos. Booking and conversation both reached `Hoàn thành`. The test gateway uses mock data and does not collect card details or move real money.
- Customer, Admin, both Staff demo accounts, and Superadmin were checked against their role landing pages; Customer access to `/studio` and `/staff` was redirected. The browser upload picker itself was not exercised; the upload endpoint returned `201` in the API contract check.
- Mock gaps to account for in broader flow testing:
  - tokens are lost when the mock restarts, so Retry after a mode change answers `401`;
  - `empty` mode still returns the lists inside a single booking;
  - a booking request is not added to the conversation.
- There is no endpoint listing rooms or staff, so the Admin types them for a clash check.

## 8. Regression scripts and current validation

From `client/`, the available scripts are:

```powershell
npm run lint
npm run build
npm run test:mock-modes
npm run test:responsive-supplement
npm run test:negative-business
npm run test:w3c-validation
```

The mock-mode runner exercises routes and roles across `normal`, `slow`, `error` and `empty`. The responsive supplement covers the listed routes and viewports in its report. Negative-business tests use isolated temporary mock fixtures. The W3C runner captures rendered React DOM and saves HTML/screenshots; it also attempts an online Nu request.

The 30/11 QA reports record 113 PASS / 0 FAIL / 1 BLOCKED in the 114-case mock-mode suite (automated Nu access was blocked), 7/7 negative-business PASS, and 21 responsive PASS. The user later manually checked the 11 updated HTML snapshots on Nu and confirmed 11/11 PASS with 0 HTML Errors; warnings/info were not reported. The native operating-system file picker itself was not opened manually. See `docs/pa3/evidence/` for the scope and evidence for each result.

Known mock limitations: restarting the mock invalidates its in-memory tokens; `empty` mode empties list endpoints but not nested collections in a single booking; a booking request is not appended to conversation messages; and there is no API for listing rooms or staff. These are documented constraints of the current mock, not hidden test results.
