# Minh — local PA#5 verification (2026-12-15)

This directory records the server-lint addition and historical evidence checks. It is **not** `checks/gates-final.txt`, an Actions screenshot, a `final` tag, or a claim that delivery commits existed during development. The initial request prohibited commits; a later request explicitly authorized separate commits for a git-am delivery. Nothing was pushed.

## Environment and base

- Base: `16e93716e511295917d1c79870b0ce0ad033e244`.
- Node 22.22.0; PostgreSQL 17.9; Oxlint 1.94.0 (same locked version as the existing client).
- Gate command: `cd server && npm run lint`, expanding to `oxlint --deny-warnings src test`; Node globals come from `server/.oxlintrc.json`.
- The new dependency declares no install scripts. Existing dependency lock entries were kept unchanged; both folders install with `npm ci --ignore-scripts`.
- All databases were empty private test databases: `pa5_minh_history` for old snapshots and `pa5_minh_verify` for the clone. Tests reset them. No development database, gateway, real email account or service secret was used.

## Server lint: an actual failure, not a planted error

`server-lint-red.txt` was captured after adding the gate but **before** editing existing source. It exits 1 for three existing unused parameters: `next` in `src/http/errorHandler.js`, and `db`/`bookingId` in `src/jobs/service.js`.

`server-lint-green.txt` is the same command after naming these unused parameters `_next`, `_db`, `_bookingId`. This is the linter's existing convention, not a new ignore rule. The Express error handler still has four parameters; `lockForBooking` still accepts two and does not change job state. No test, lint rule, checked path or workflow failure policy was weakened.

Captured text normalizes trailing spaces and line endings for a clean patch. Messages, assertions, command names and exit codes are retained. These are local runs, not GitHub CI runs.

## F: today's replay of two real historical commits

- `f-history-red.txt`: the unchanged real-HTTP concurrency test at `1684d7f` fails with HTTP 500 / PostgreSQL `40P01` (0/1 pass, exit 1).
- `f-history-green.txt`: that same test at `08f9f23` passes (1/1, exit 0). `git diff 1684d7f 08f9f23 -- server/test/R2-chat-booking-concurrency.test.js` is empty.
- These commits are ancestors of the base. They were checked out in separate detached worktrees on 15/12. The worktrees reused installed runtime dependencies whose locked entries match those historical snapshots; no old source or tests were edited.
- For an independent reproduction, create a separate worktree at each named commit, run `npm ci --ignore-scripts` in its `server/`, set `DATABASE_URL` to an empty private test database and run `node --test --test-concurrency=1 test/R2-chat-booking-concurrency.test.js` there. Do not run the two snapshots concurrently on one database.

This does not assert that today's replay ran on December 13. The original dated AI-LOG entry is preserved.

## Fresh-copy check of the new gate and existing gates

A fresh clone was made directly from the upstream repository and checked out at the base above. The working patch was then applied. Dependencies came from `npm ci --ignore-scripts` in each folder; see `server-install.txt` and `client-install.txt`. The copy is a **clone of the base plus an applied patch**, not a committed version of the patch.

`local-gates.txt` contains full output and exit status for these commands, run with the same scripts/working directories as the workflow and HARNESS §3:

```sh
(cd server && npm run lint)
(cd server && npm test)
(cd client && npm run lint)
(cd client && npm run build)
(cd client && npm run test:pa4)
```

The source/tests used by those commands are the same as the delivered patch. The client job, push/PR triggers and PostgreSQL service were compared structurally with the base workflow; only the server lint step and server job display name changed. YAML was parsed locally; no new GitHub Actions run was triggered.

An initial attempt to clone from an old local checkout did not contain the selected base object; checkout failed before any gate could run. That setup failure is not counted as a passing verification. The successful verification uses the direct upstream clone described above.

## Historical self-review evidence

HARNESS §5 distinguishes evidence levels. A reports three ARIA errors from the old log; A2 is the separate paragraph-label fix whose before/after is visible in `e3bad4c`. D's tests and corrected code came in the same commit `e611471`. H has a dated lint report and final `fillProposal` code but no committed `useSlot` state or original red output. F has a directly replayed red/green pair. No missing hash, original output or cause of a rules-file change was invented.

No earlier AI-LOG entries or submitted files were edited. The formatter, final tag, final gate capture, CI screenshot and other members' unfinished dossier sections remain their responsibility. The git-am series now separates the delivery commits. Because packaging happened after implementation, it cannot create missing development-time history or CI evidence. Commit-message references in HARNESS resolve to actual commits after git am; original captures below were not changed into evidence of a committed development sequence.

## Git-am delivery

The code/configuration and test results in this directory are unchanged from the initial verified git-apply delivery. The user subsequently requested a mail patch. Separate delivery commits were created at the current time, without amending, rebasing or backdating anything. Gate/rules references use stable Git message lookups so they resolve even if a recipient's git-am committer metadata changes the hashes.
