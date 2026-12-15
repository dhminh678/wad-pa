# HARNESS — GradStudio (PA#5)

> **Khung — đang soạn (15/12/2026).** Bảy mục theo rubric `docs/pa5/PA5-rubric-harness-and-ai-dossier.pdf`. Ô `TODO(...)` ghi người phụ trách theo `docs/pa5/PhanCongPA5.md`. Mọi commit nêu ở đây phải mở được và đúng nội dung (người chấm mở từng commit; history thắng lời kể). Xóa khối ghi chú này khi chốt.

## 1. Team

| Name | Student ID | Parts of GradStudio |
|---|---|---|
| Nguyễn Anh Tuấn | 23120184 | PA#2 `index.html`; PA#3 React/Vite set-up, mock server, contract checker, G1/G2/G11; PA#4 server skeleton, config, database and seed, sign-in/JWT/roles, catalogue, Admin accounts and settings, uploads, S1–S5 tests; harness (rules file, CI) |
| Lê Công Phúc | 23120330 | PA#2 Admin screen (`studio.html`); PA#3 customer flow G3, G7, G9; PA#4 VNPay sandbox payments, staff jobs, photo choice and receipt, reminder e-mails |
| Đặng Hồng Minh | 24120090 | PA#2 `booking.html`; PA#3 Admin/Staff flow G4–G6, G8, G10; PA#4 chat, clash check and suggestions, proposals, bookings; PA#5 server linter and self-review evidence |

TODO(cả nhóm): mỗi người đọc lại dòng của mình.

## 2. The gates

| Gate | What it checks | Tool | Command | Where it runs | Added in | Went red in |
|---|---|---|---|---|---|---|
| Server tests | R1–R9, S1–S5, sign-in, roles, seed — real HTTP against the app on PostgreSQL | `node:test` | `cd server && npm test` | local; CI job `server` | `8810b35` (scaffold, 10/12) | committed red before their code, e.g. `3b01828 test(R4)` (red) → feature commits; `1684d7f test(R2)` concurrency test red → Minh's fix (AI-LOG 2026-12-13 Minh) |
| Client linter | React and JS rules (`rules-of-hooks`, unused vars, React Compiler rules) | `oxlint` with `client/.oxlintrc.json` | `cd client && npm run lint` | local; CI job `client` | `22a47a9` (23/11) | `rules-of-hooks` error on a helper named `useSlot`, renamed `fillProposal` (AI-LOG 2026-11-27 Minh, "Luồng Admin, Staff và tài liệu") |
| Client build | the React app compiles for `client/dist/` | Vite | `cd client && npm run build` | local; CI job `client` | `22a47a9` (23/11) | no red run recorded yet |
| Client UI tests | PA#4 screens on the real API (proposal notices, `current` thread, package/headcount) in jsdom | `node:test` + jsdom | `cd client && npm run test:pa4` | local; CI job `client` | `fcc80af` (13/12, Minh) | `fef83f6 test(R2)` committed red → `28f94ef fix(R2)` (AI-LOG 2026-12-14 Minh) |
| Contract check | every example in `docs/api/` against the running API | `tools/contract-check.mjs` (official since `25883bc`) | `cd server && npm run seed && npm start`, then `node tools/contract-check.mjs --only <file>` | local only (needs a seeded, running server) | `86227f8` (ours, 24/11) → `25883bc` (official, 14/12) | `--only 06-admin.md` failed every `{{token:…}}` example with "no sign-in request example"; tool fixed in `ae2f29c` (AI-LOG 2026-12-10 Tuấn) |
| CI | runs the server and client gates on every push and pull request | GitHub Actions, `.github/workflows/ci.yml` (Node 22, `postgres:17` service) | runs itself | GitHub | `ba2cc1e` (15/12) | TODO(Tuấn): first red run on GitHub, and the commit that turned it green |
| Formatter check | **not set up yet** | TODO(Phúc) | TODO | local; CI | TODO | TODO |
| Server linter | Node/ES-module JS in server/src and server/test; errors and warnings fail | Oxlint 1.94.0, server/.oxlintrc.json (Node globals) | `cd server && npm run lint` | local; configured in CI job server before tests | `:/add strict server gate so warnings fail` (15/12 delivery; resolve as explained in §4) | Local lint exit 1 on three pre-existing unused parameters, then exit 0 after renaming them; [raw output](checks/minh-pa5/server-lint-red.txt) and [green output](checks/minh-pa5/server-lint-green.txt) |

A gate that cannot fail is not a gate. Weakening one to go green (test removed or `.skip`ped, assertion loosened, lint rule off, `eslint-disable`, a CI step that cannot fail) is forbidden by `AGENTS.md` unless the reason is written here or in that commit's message. The client linter's only warning, `resultFor` unused in `client/tests/mock-mode-regression.mjs:827`, is a warning, not an error, and has been there since PA#3.

## 3. How to run them

From a fresh copy, with Node 22 (22.12+ for the lint tool; verified on 22.22.0) and an empty PostgreSQL 17 database:

```sh
git clone https://github.com/nguyenanhtuan2702/gradstudio-pa2-repo.git gradstudio && cd gradstudio
git checkout final
cd server && npm ci --ignore-scripts && cd ..
cd client && npm ci --ignore-scripts && cd ..
# Tests need only DATABASE_URL, pointing at an EMPTY test database: npm test wipes it and makes its own JWT_SECRET and VNPay test values.
export DATABASE_URL=postgres://user:pass@localhost:5432/gradstudio_test
```

Gates, one line each, from the repository root:

```sh
(cd server && npm run lint)              # server linter: warnings also fail
(cd server && npm test)                  # server tests
(cd client && npm run lint)              # client linter
(cd client && npm run build)             # client build
(cd client && npm run test:pa4)          # client UI tests (start the real API from server/)
```

Contract check (needs a seeded server): copy `server/.env.example` to `server/.env`, set `DATABASE_URL` (another empty database) and a long random `JWT_SECRET`, then `cd server && npm run seed && npm start`, and in a second shell `node tools/contract-check.mjs --only 01-auth.md` (seed and restart before each file of `docs/api/`).

The workflow configures these five gate commands on every push and pull request (subshells above keep the local shell at the root): <https://github.com/nguyenanhtuan2702/gradstudio-pa2-repo/actions>. These are the same commands as `AGENTS.md` ("Kiểm tra xong") and `.github/workflows/ci.yml`.

Local verification for Minh's changes before the delivery commits is documented in [checks/minh-pa5/README.md](checks/minh-pa5/README.md). It is not an Actions run or final-tag evidence. The server lint step has not been pushed, so the earlier CI run does not demonstrate this new step. The initial delivery had no commits; the later git am request authorized separate delivery commits. These were prepared after the implementation and local checks, not recorded during those earlier steps.

Output of every gate on the final commit in a fresh copy: [`checks/gates-final.txt`](checks/gates-final.txt). Actions page: [`checks/ci-runs.png`](checks/ci-runs.png).

## 4. Rules file timeline

The rules file is `AGENTS.md` at the root. From PA#2 to PA#3 it was moved to `docs/pa2/AGENTS.md` and a new one started (`0283afa`, `e5a395d`). History: `git log --follow -p -- AGENTS.md`.

| Date | Commit | Author | Line added / changed / removed | Why (incident §5, AI-LOG entry, or team decision) |
|---|---|---|---|---|
| 2026-11-02 | `34d8ad2` | Tuấn | Created for PA#2: goals, fixed technology (no CSS/JS framework, no CDN or web fonts, no build step, no JavaScript), Never list (no backend, no real payment, no fake saving) | PA#2 rubric; team decision |
| 2026-11-04 | `44d248b` | Tuấn | Changed: the fixed-width example `width: 1200px` → `1280px`; a note on what JavaScript may be used for | Reason not recorded at the time; the commit message only says "Hoàn thành file index và bổ sung file css để thiết kế file index", and no AI-LOG entry mentions the rules file that day |
| 2026-11-04 | `5f36e04` | Tuấn | Technology section split into 2.1 HTML/CSS, 2.2 JavaScript, 2.3 dependencies, 2.4 run environment | Reason not recorded at the time; the commit message only says "Bổ sung và chỉnh sửa file agent" |
| 2026-11-05 | `e1ca74d` | Tuấn | Rewritten after the final brief: three screens, story data, states per page | The final GradStudio brief: AI-LOG 2026-11-05 "Dựng lại ba màn hình theo brief cuối" rebuilt the screens from it and says the final brief wins over the old `AGENTS.md`; the commit message only says "Update file agent" |
| 2026-11-06 | `31c856a` | Tuấn | Screen paths and who owns which page; the React allowance replaces "no framework" | AI-LOG 2026-11-06 "Đồng bộ tên thành viên và file HTML trong tài liệu": the ownership table was added to `README.md`, `AGENTS.md` and the other PA#2 documents |
| 2026-11-24 | `86227f8` | Tuấn | Added "PA#3 — React/API rules": `docs/api/` → mock → React order, relative `/api/...`, `MOCK_MODE`, `contract-check` on a fresh mock | PA#3 plan; AI-LOG 2026-11-24 "Chỉnh quy trình nghiệm thu theo nguyên tắc contract-first" |
| 2026-11-26 | `0283afa` | Tuấn | Root file removed; the PA#2 rules archived as `docs/pa2/AGENTS.md` | Repository clean-up for PA#3 (AI-LOG 2026-11-26 "Gom tài liệu PA#3 vào `docs/pa3/`") |
| 2026-12-01 | `e5a395d` | Tuấn | New PA#3 rules file; among others "Không tắt lint rule, thêm suppression, hoặc làm yếu test để đạt PASS" | Written during the PA#3 audit (AI-LOG 2026-11-30 "Audit và cleanup cấu trúc repository PA#3": "Tạo root `AGENTS.md` PA#3"). Why the lint/suppression line in particular was added is not recorded |
| 2026-12-10 | `db60bc7` | Tuấn | Rewritten for the Express server: stack, order `docs(api)` → `test` → `feat`, NEVER list (`.env`, `cors()`, string SQL, editing tests, install scripts, client money fields, uploads, stack traces, history rewrites), "done" check | PA#4 rubric (S1–S5, criterion 8) |
| 2026-12-10 | `dcdd432` | Tuấn | Added the root-files line; "move" files with `git mv` after writing it in `docs/pa3/REPOSITORY_CLEANUP_REPORT.md` | Root clean-up for PA#4 (`REPOSITORY_CLEANUP_REPORT.md` §6) |
| 2026-12-15 | `8d5ae66` | Tuấn | Added: PA#5 sources and "same commands in AGENTS.md, HARNESS.md §3 and CI"; never edit a handed-in AI-LOG entry; never weaken a gate to go green without a written reason; never bury a harness change in a feature commit | Team decision on reading the PA#5 rubric (criteria 2, 4, 6); AI-LOG 2026-12-15 "Dựng khung PA#5" |
| 2026-12-15 | `9565be8` | Tuấn | Changed: prompts go to `docs/pa5/brief.md`, log under `## PA#5`, each in its own commit; root files list the PA#5 hand-in; `BACKEND.md` kept at the root | PA#4 files moved to `docs/pa4/` (`4c5a99b`); team decision |
| 2026-12-15 | `4c9ff6c` | Tuấn | Added the client gate commands (`lint`, `build`, `test:pa4`) and "a new gate changes this file, HARNESS.md §3 and `ci.yml` together" | CI added in `ba2cc1e` |
| 2026-12-15 | `180e31b` | Tuấn | Added: never exclude a path by a bare name that is also a code folder; anchor it and check a fresh clone | Incident B (§5): `.gitignore` `uploads/` (fixed `2935e20`) and `robocopy /XD uploads` (AI-LOG 2026-12-15 "Tạo thư mục nộp bài") |

| 2026-12-15 | `:/require the same server lint command as CI` | Minh | Added server `npm run lint` between install and tests; same command as the workflow and §3 | The new strict lint gate caught three unused parameters on the existing code; see local evidence and the PA#5 Minh log |

The last row refers to the rules-only delivery commit created after the user requested git am. Earlier timeline rows are unchanged. The gate, cleanup, CI, rules, evidence, dossier and log are separate delivery commits, but were packaged after implementation; this does not retroactively prove that each was committed when the original work happened.

Delivery references beginning with `:/` are Git commit-message lookups, not invented hashes. Use `git rev-parse ':/add strict server gate so warnings fail'` or `git show ':/require the same server lint command as CI'`. They resolve on both the source branch and a git-am copy, whose hashes may differ because of committer metadata. Historical hashes elsewhere in this document are unchanged.

Every new change to `AGENTS.md`: its own commit, the reason in the message, and a row here the same day.

## 5. Self-review

At least three incidents from at least two milestones, at least one caught by an automated gate. Minh checked rows A, A2, D, F and H against the history and the dated log; evidence limits are explicit below. Other owners' rows are preserved.

| # | Milestone | What the assistant produced | What caught it | Fix commit | Rule added (row in §4) or why none | Owner |
|---|---|---|---|---|---|---|
| A | PA#2 | Three ARIA errors in page3.html, as reported in the 04/11 log: labels on generic divs and tabs without panels | Nu Checker, as recorded in AI-LOG 04/11; validator images exist in the historical tree | `54872a2` contains the corrected page and images; its parent is a placeholder, not the three-error version | Existing PA#2 rules required valid HTML/Nu Checker; no incident-specific new rule is evidenced. This is a reported incident, not a separately committed failing page; see A2 for a directly visible ARIA fix | Minh |
| A2 (separate) | PA#2 | booking.html gave a paragraph user-profile an aria-label forbidden for that role | Nu Checker error recorded in AI-LOG 06/11 Minh; checks/validator-booking.png and manual check in docs/pa2/checks | `e3bad4c`: the parent has the attribute and the fix removes it | No new rule needed: PA#2 AGENTS.md already required zero Nu Checker errors. This is the 06/11 paragraph-label issue, not a re-description of the three 04/11 errors | Minh |
| B | PA#4 | `.gitignore` line `uploads/` not anchored, so `server/src/uploads/` was never committed | `npm ci --ignore-scripts` + `npm test` on a clean `git worktree` | `2935e20` | `180e31b`: never exclude a path by a bare name that is also a code folder (the same mistake came back on 15/12 with `robocopy`) | Tuấn |
| C | PA#4 | S2 test regex too broad, flagged `jwt.sign(…, { algorithm: 'HS256' })` | `npm test` red after the scaffold | TODO | none: test left as committed, code changed (AI-LOG 2026-12-10) | Tuấn |
| D | PA#4 | sendRequest compared a repeat wish with the old request instead of the latest proposal, according to the 10–11/12 log | The log reports two R2-request-revision failures; the regression cases are present in Git | `e611471` contains both the regression file and corrected comparison against previous.day/proposal time | No new rule proven for this incident; test-first was already required. Test and code arrived together in this commit, so this row does not claim a separate historical red test commit | Minh |
| E | PA#4 | `PaymentResultPage` stuck on "Đang xác minh" under React StrictMode; deposit still sent `scenario` | the browser (`npm run dev`), server `400` | `1323b7c` | TODO | Phúc |
| F | PA#4 | Customer chat held users FOR UPDATE before the conversation; booking creation held the conversation before a users FK check | Automated real-HTTP/PostgreSQL test `1684d7f`; rechecked on 15/12: 500/deadlock at the test commit, then green after the fix | `08f9f23`: users FOR NO KEY UPDATE keeps routing serialized and permits the FK KEY SHARE lock; test unchanged | Existing transaction/ownership/test-first constraints were sufficient; no new AGENTS.md rule is recorded for this incident. Regression remains in the server test gate | Minh |
| G | PA#4 | our own rewrite of `contract-check.mjs` differed from the official tool | official tool run on 14/12 | `25883bc` | TODO | Tuấn |
| H | PA#3 | Helper useSlot was interpreted as a React Hook in an event handler, according to AI-LOG 27/11 Minh | The dated log reports npm run lint / rules-of-hooks catching it; no raw red log or CI run from that day is retained | `a2c37ba` has the final fillProposal helper; the log entry is present in `f12bfb0`. No useSlot state/rename diff was found in the reachable SchedulePanel history | Existing client/.oxlintrc.json from `22a47a9` already made rules-of-hooks an error. No extra rule needed; do not attribute the later AGENTS.md suppression rule to this incident without evidence | Minh |

### Evidence notes for Minh's incidents

- **A versus A2:** `git show 54872a2^:page3.html` is a 31-line placeholder; `git show 54872a2:page3.html` shows the final groups/buttons, not a diff removing the three reported errors. Do not invent a committed red HTML state. The separate `git show e3bad4c -- booking.html` directly removes aria-label from a paragraph; the image/manual check were added in that commit. Nu Checker was not rerun today.
- **D:** `git log --follow -- server/test/R2-request-revision.test.js` introduces the file in `e611471`; `git show e611471 -- server/src/conversations/service.js server/test/R2-request-revision.test.js` contains both. The old log's pre-commit failure is reported, not established as a separately runnable old commit. The PA#4 audit note remains untouched.
- **F:** `1684d7f` is an ancestor of `08f9f23`. The diff between them changes the row-lock mode, not the concurrency test. The exact old test was rerun on PostgreSQL 17 in isolated historical worktrees and a dedicated test DB on 15/12: [red](checks/minh-pa5/f-history-red.txt), [green](checks/minh-pa5/f-history-green.txt). This is today's reproduction, not a newly invented run from December 13.
- **H:** the initial committed SchedulePanel already says fillProposal; no useSlot version was found in that reachable file history to check out. `f12bfb0` records the lint failure and rename in AI-LOG. This proves a recorded local lint incident, not a CI failure or a visible rename commit. The root-rules rationale stays 'not recorded' where the earlier timeline says so.
- These entries cross PA#2, PA#3 and PA#4. F supplies directly reproducible automated failure evidence; A and H retain their limits instead of inflating the claim. No earlier AI-LOG entry, submitted file, test or commit was changed to improve the story.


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


**Minh's contribution:** On the next project I would put server lint and the existing tests in CI before the first server feature. The strict lint command found unused callback parameters immediately, and the concurrency regression demonstrated a failure that a successful build would miss. I would keep the same commands in the rules file and run guide and record each real failure when it happens. This is my contribution to §7, not a decision recorded on behalf of the whole team.
