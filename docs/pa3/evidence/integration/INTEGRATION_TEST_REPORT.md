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

An earlier `GradStudio-PA3.zip` was created and checked at integration time. It is not present in the current repository; generate a fresh archive only after cleanup and the final build. The submission archive must contain `.git/` and `client/dist/`, and exclude `node_modules/`.

## Limits

This report covers the sample path on the normal mock mode. Follow-up regression across `normal`, `slow`, `error` and `empty` is recorded in `../mock-modes/MOCK_MODE_TEST_REPORT.md`; responsive results are in `../responsive/RESPONSIVE_TEST_REPORT.md`, negative scenarios in `../negative-business/NEGATIVE_BUSINESS_TEST_REPORT.md`, and manual W3C results in `../w3c/W3C_VALIDATION_REPORT.md`. The native operating-system file picker was not manually opened; the upload input/API were covered through automated and contract checks.
