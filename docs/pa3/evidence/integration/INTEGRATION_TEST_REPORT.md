# PA#3 Integration Test Report

- **Date:** 30/11/2026
- **Scope:** Tuấn — integrate the delivered pages, role routes, and sample cross-role flow.
- **Environment:** Dedicated local mock on port `3002` and temporary Vite proxy on port `5174`; both test servers were stopped after verification. The existing mock on port `3001` was not used for business-flow changes.

## Results

| Check | Result |
|---|---|
| Customer home/catalogue and chat route | Pass; catalogue, sample conversation, proposal, and request form loaded. |
| Customer agreement and booking route | Pass; agreeing to the sample proposal changed the conversation to `Đã chốt lịch`; `/bookings/GS-1024` loaded booking details and reminders. |
| Deposit test gateway | Pass; simulated success changed booking to `Đã đặt lịch`, marked deposit paid, and produced reminder/job data. No real payment was made. |
| Staff route and job update | Pass; Mai saw the job created after deposit and updated its progress. |
| Remaining payment and photo choice | Pass; Customer selected the existing preview, initialized payment, and confirmed simulated success. |
| Admin final-file link | Pass; Admin saved a demo `.test` link to the completed booking. |
| Customer receive and status sync | Pass; Customer received the photos; booking and conversation both displayed `Hoàn thành` in their respective pages. |
| Role landing and guard checks | Pass; the demo Customer, Admin, both Staff accounts, and Superadmin opened their matching routes; Customer access to `/studio` and `/staff` was redirected. |
| API contract checker | Pass: `57/57` examples across `24` endpoints. |
| Staff image upload | Contract endpoint passed with HTTP `201`. The browser file-picker interaction itself was not exercised in this run. |

## Build checks

Run from `client/`:

```powershell
npm run lint
npm run build
```

Both commands passed after the integration changes.

## Repository archive

Created `GradStudio-PA3.zip` in the repository root (about 129 MB). The archive contains `.git/` and `client/dist/`; the archive listing was checked and contains no `node_modules/` entries. It reflects the current working tree and should be rebuilt after any later regression fixes.

## Limits

This report covers the sample path on the normal mock mode. Regression across `slow`, `error`, `empty`, responsive widths, and the browser file-picker flow remains part of the planned final regression pass.
