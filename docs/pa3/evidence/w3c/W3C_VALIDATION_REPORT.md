# W3C HTML Validation Report — GradStudio PA#3

**Ngày:** 30/11/2026<br>
**Browser:** Google Chrome 158.0.8127.37, headless via Playwright.<br>
**Build:** `npm run build`; application served with `vite preview`; mock mode `normal` for primary routes.<br>
**HTML source:** actual React DOM from `document.documentElement.outerHTML`; saved HTML and screenshot for every captured page.<br>
**Validator:** [Nu HTML Checker](https://validator.w3.org/nu/?out=json); POST, `Content-Type: text/html; charset=utf-8`, `Accept: application/json`.<br>
**First online response:** HTTP 403 (text/html; charset=UTF-8).<br>
**Automated UI fallback attempt:** BLOCKED: official UI displayed an access security challenge; the user's later manual upload succeeded.
**Manual recheck:** Người dùng xác nhận đã tải lại cả 11 snapshot mới lên Nu HTML Checker và cả 11 đều PASS; Errors = 0. Warnings/Info không được cung cấp. Không chụp thêm ảnh theo yêu cầu.

## Manual findings on the previous snapshots

- The user manually submitted the earlier versions of all 11 snapshots and reported one “Start tag seen without seeing a doctype first” error on each. File 08 also reported the `aria-label` on a generic `div` error shown in the [attached screenshot](./user-reported-errors.png). The prior versions therefore had 12 reported errors total; warning/info counts were not supplied.
- Fixed the capture so each current snapshot includes the browser's serialized `<!DOCTYPE html>` declaration.
- Added `role="group"` to the Superadmin identity container so its accessible label is attached to a named group.
- The current snapshots below were regenerated after those fixes. The user manually rechecked these updated files and confirmed they all pass; the previous 12 findings are not current results.

## Routes

| Route | Role | Errors | Warnings | Info | Status | Evidence / note |
|---|---|---:|---:|---:|---|---|
| `/` | Visitor | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/01-home-visitor.html |
| `/` | Customer | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/02-home-customer.html |
| `/login` | Visitor | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/03-login-visitor.html |
| `/bookings/GS-1024` | Customer | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/04-booking-customer.html |
| `/payments/test/GS-1024` | Customer | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/05-test-payment-customer.html |
| `/studio` | Admin | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/06-studio-admin.html |
| `/staff` | Staff | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/07-staff.html |
| `/superadmin` | Superadmin | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/08-superadmin.html |

## Additional DOM states

| State — route | Errors | Warnings | Info | Status | Evidence / note |
|---|---:|---:|---:|---|---|
| Loading — `/` | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/09-home-customer-loading.html |
| Error — `/` | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/10-home-customer-error.html |
| Empty — `/` | 0 | — | — | **PASS** | Người dùng xác nhận manual PASS; ./html/11-home-customer-empty.html |

## Summary

- Automated Nu POST results: 0/11 because the service returned HTTP 403. The user then manually rechecked the updated files on Nu and confirmed **11/11 PASS, 0 Errors**.
- Warnings and Info: counts not reported by the manual check; shown as dashes in the route tables.
- PASS: 11; FAIL: 0; BLOCKED: 0 for the manual route results.
- Goal of zero Errors: **met for all 11 checked route/state snapshots**, based on the user's manual confirmation.
- Validator errors are counted only from a received Nu JSON `messages` array with `type: "error"`; warnings and info are counted separately.
- 11 actual rendered DOM snapshots were saved, including the eight required route/role combinations and Customer Home Loading/Error/Empty. Errors are 0 per the manual result; Warnings/Info were not reported.
- User-reported pre-fix findings: 12 errors across the 11 old files (one doctype error per file, plus one Superadmin label error); fixes were applied before the manual 11/11 PASS recheck.
- No `<dialog>`, `role="dialog"` or `aria-modal` UI is defined by the current source. Important forms are represented on the Studio, Staff, Booking and Test Payment route snapshots.
- Prior regression report remains unchanged: 113 PASS, 0 FAIL, 1 BLOCKED as recorded in [MOCK_MODE_TEST_REPORT.md](../mock-modes/MOCK_MODE_TEST_REPORT.md).

## Transport and files

- The automation POST and official UI attempt remain documented under `responses/` and `network/`; automation was blocked by HTTP 403/security challenge. The later manual PASS result was provided in chat; no additional validator screenshot was requested or captured.
- HTML and screenshots are stored under `html/` and `screenshots/`.
- Original `mock/data/*.json` SHA-256 baseline: {"accounts.json":"371e9c5b2adea76a9bcadb4c9544830deff3fbe60795150dcc6b7a082ddb0589","admin.json":"2d7b0d42dc72fb8af70c873fc6646b2faa6833b11eff4079c159e8b7e35038e9","bookings.json":"6c25f0373854d86ba832f5303236ba59c4d0a45b4dfcabf3ff7f04feef28a0c2","catalogue.json":"5ff757fd6968100a08ac82ede3b3551e1a5bf1e58746ce89e9bf11ada0a1c0a9","conversations.json":"d38d714f696d73c68f4f336fb1d967e202f5ccfbe0ee1f954780ae7192994ad3","staff.json":"a76de07ff15e4902f159ce1646d138cd269c9e16842bb97e1dcae9269737caa5"}
- Seed integrity after capture: **PASS — unchanged**.
- Automated Nu JSON retrieval may be retried with `npm run test:w3c-validation` when the official service allows access. No Cloudflare challenge was bypassed.
