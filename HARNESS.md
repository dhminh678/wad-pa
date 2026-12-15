# HARNESS — GradStudio (PA#5)

> **Khung — đang soạn (15/12/2026).** Bảy mục theo rubric `docs/pa5/PA5-rubric-harness-and-ai-dossier.pdf`. Ô `TODO(...)` ghi người phụ trách theo `docs/pa5/PhanCongPA5.md`. Mọi commit nêu ở đây phải mở được và đúng nội dung (người chấm mở từng commit; history thắng lời kể). Xóa khối ghi chú này khi chốt.

## 1. Team

| Name | Student ID | Parts of GradStudio |
|---|---|---|
| Nguyễn Anh Tuấn | 23120184 | PA#2 `index.html`; PA#3 React/Vite set-up, mock server, contract checker, G1/G2/G11; PA#4 server skeleton, config, database and seed, sign-in/JWT/roles, catalogue, Admin accounts and settings, uploads, S1–S5 tests; harness (rules file, CI) |
| Lê Công Phúc | 23120330 | PA#2 Admin screen (`studio.html`); PA#3 customer flow G3, G7, G9; PA#4 VNPay sandbox payments, staff jobs, photo choice and receipt, reminder e-mails |
| Đặng Hồng Minh | 24120090 | PA#2 `booking.html`; PA#3 Admin/Staff flow G4–G6, G8, G10; PA#4 chat, clash check and suggestions, proposals, bookings |

TODO(cả nhóm): mỗi người đọc lại dòng của mình.

## 2. The gates

| Gate | What it checks | Tool | Command (from the repo root) | Where it runs | Added in | Went red in |
|---|---|---|---|---|---|---|
| Server tests | R1–R9, S1–S5, auth, seed over real HTTP | `node:test` | `cd server && npm test` | local, CI | `8810b35` (scaffold, 10/12) | TODO(Tuấn): e.g. a `test(Rx)` red commit such as `3b01828` |
| Client linter | React/JS rules | `oxlint` (`client/.oxlintrc.json`) | `cd client && npm run lint` | local, CI | `22a47a9` (23/11) | TODO: a run with an error |
| Client build | the app compiles | Vite | `cd client && npm run build` | local, CI | `22a47a9` | TODO |
| Client UI tests | PA#4 UI behaviour | `node:test` | `cd client && npm run test:pa4` | local, CI | TODO | TODO |
| Contract check | `docs/api/` examples against the running API | `tools/contract-check.mjs` (official) | `node tools/contract-check.mjs --only <file>` | local | `86227f8` (ours, 24/11) → `25883bc` (official, 14/12) | TODO |
| Formatter check | **chưa có** | TODO(Phúc): e.g. Prettier `--check` | TODO | local, CI | TODO | TODO |
| Server linter | **chưa có** | TODO(Minh): e.g. `oxlint` in `server/` | TODO | local, CI | TODO | TODO |
| CI workflow | runs the gates on every push | GitHub Actions `.github/workflows/ci.yml` | — | CI | TODO(Tuấn) | TODO |
| Pre-commit hook (optional) | TODO | `.githooks/` + `core.hooksPath` (no install script) | TODO | pre-commit | TODO | TODO |

Rubric: a gate that cannot fail is not a gate; a gate weakened to go green (test removed/`.skip`, assertion loosened, lint rule off, `eslint-disable`, CI step that cannot fail) drops the criterion one band unless the reason is written here or in that commit's message.

## 3. How to run them

TODO(Tuấn): from a fresh copy — `git clone`, `git checkout final`, Node 22, PostgreSQL 17, `server/.env` from `.env.example` (which variables to set: `DATABASE_URL`, `JWT_SECRET`, …), `npm ci --ignore-scripts` in `server/` and `client/`, then one line per gate. Same commands as `AGENTS.md` and the CI workflow.

Actions page: TODO(Tuấn) — `https://github.com/nguyenanhtuan2702/gradstudio-pa2-repo/actions`

Output of every gate on the final commit in a fresh copy: [`checks/gates-final.txt`](checks/gates-final.txt). Actions screenshot: [`checks/ci-runs.png`](checks/ci-runs.png).

## 4. Rules file timeline

The rules file is `AGENTS.md` (PA#2 copy archived at `docs/pa2/AGENTS.md`). `git log --follow -- AGENTS.md`:

| Date | Commit | Author | Line added / changed / removed | Why (incident §5, AI-LOG entry, or team decision) |
|---|---|---|---|---|
| 2026-11-02 | `34d8ad2` | Tuấn | TODO(Tuấn) | TODO |
| 2026-11-04 | `44d248b` | Tuấn | TODO | TODO |
| 2026-11-04 | `5f36e04` | Tuấn | TODO | TODO |
| 2026-11-05 | `e1ca74d` | Tuấn | TODO | TODO |
| 2026-11-06 | `31c856a` | Tuấn | TODO | TODO |
| 2026-11-24 | `86227f8` | Tuấn | TODO | TODO |
| 2026-11-26 | `0283afa` | Tuấn | TODO | TODO |
| 2026-12-01 | `e5a395d` | Tuấn | TODO | TODO |
| 2026-12-10 | `db60bc7` | Tuấn | Rules file rewritten for the Express server (stack, order docs → test → feat, NEVER list) | PA#4 rubric |
| 2026-12-10 | `dcdd432` | Tuấn | TODO | TODO |
| 2026-12-15 | `8d5ae66` | Tuấn | Added: PA#5 sources and "same commands in AGENTS.md, HARNESS.md §3 and CI"; never edit a handed-in AI-LOG entry; never weaken a gate to go green without a written reason; never bury a harness change in a feature commit | Team decision on reading the PA#5 rubric (criteria 2, 4, 6); AI-LOG 2026-12-15 "Dựng khung PA#5" |
| 2026-12-15 | `9565be8` | Tuấn | Changed: prompts go to `docs/pa5/brief.md`, log under `## PA#5`, each in its own commit; root files list the PA#5 hand-in; `BACKEND.md` kept at the root | PA#4 files moved to `docs/pa4/` (`4c5a99b`); team decision |

Rubric: at least two lines must trace to an incident in §5 or an AI-LOG entry. Every new change to `AGENTS.md` from now on: its own commit, with the reason in the message, and a row here the same day.

## 5. Self-review

At least three incidents from at least two milestones, at least one caught by an automated gate. Candidates found in `AI-LOG.md` — TODO: the owner checks each commit, then keeps three to five:

| # | Milestone | What the assistant produced | What caught it | Fix commit | Rule added (row in §4) or why none | Owner |
|---|---|---|---|---|---|---|
| A | PA#2 | `page3.html` with three ARIA errors (`aria-label` on generic `div`, `role="tab"` without `tabpanel`) | W3C Nu Checker | TODO | TODO | Minh |
| B | PA#4 | `.gitignore` line `uploads/` not anchored, so `server/src/uploads/` was never committed | `npm ci --ignore-scripts` + `npm test` on a clean `git worktree` | `2935e20` | TODO (candidate rule: anchor ignore patterns, check a fresh clone) | Tuấn |
| C | PA#4 | S2 test regex too broad, flagged `jwt.sign(…, { algorithm: 'HS256' })` | `npm test` red after the scaffold | TODO | none: test left as committed, code changed (AI-LOG 2026-12-10) | Tuấn |
| D | PA#4 | `sendRequest` compared with the old request instead of the Admin's new proposal | new `R2-request-revision` tests | TODO | TODO | Minh |
| E | PA#4 | `PaymentResultPage` stuck on "Đang xác minh" under React StrictMode; deposit still sent `scenario` | the browser (`npm run dev`), server `400` | `1323b7c` | TODO | Phúc |
| F | PA#4 | chat and booking creation deadlocked under concurrency | `1684d7f test(R2)` concurrency test | TODO | TODO | Minh |
| G | PA#4 | our own rewrite of `contract-check.mjs` differed from the official tool | official tool run on 14/12 | `25883bc` | TODO | Tuấn |
| H | PA#3 | TODO(Phúc/Minh): pick from `## PA#3` in `AI-LOG.md` | TODO | TODO | TODO | TODO |

## 6. Human gates

Steps not handed to the assistant (cannot be undone with one command). TODO(Phúc): who ran each, and where it is recorded:

| Step | Who | Recorded in |
|---|---|---|
| Push to `main` (always after the member's explicit "push") | TODO | commit author; AI-LOG entries "Push lên origin" |
| `npm run seed` / `npm test` wipe the database they point at | TODO | `AGENTS.md` (tests on `gradstudio_test` only) |
| Typing the VNPay test card on the sandbox page | Tuấn, Phúc | AI-LOG 2026-12-14 (Phúc), 2026-12-15 T11 (`Tool: none`) |
| `marking.env` / `server/.env` with the sandbox secret — never in git | TODO | `.gitignore`, `AGENTS.md` NEVER list |
| Rewriting history (force-push, squash, rebase) — never | TODO | `AGENTS.md` NEVER list |
| Work kept from the assistant: TODO (e.g. the official T11 walk, `Tool: none`) | TODO | TODO |

Also required: no secret ever committed (S2 check, AI-LOG 2026-12-13 T9); `.env.example` without values.

## 7. What we would change

TODO(cả nhóm): one paragraph — the gate we would set up first on the next project, and why.
