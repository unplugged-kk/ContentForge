# Handover

Written 2026-11-29. The previous handover is the CI section below. The older archive is [`archive/HANDOVER-2026-11-11.md`](archive/HANDOVER-2026-11-11.md). The root [`../HANDOVER.md`](../HANDOVER.md) is the 2026-11-11 marketing-site note, not this file.

## Current session, standalone speech test

Written 2026-12-18. Branch `inf/fix-contentforge-standalone-speech-test-3b05`, one commit, rebased onto `876b774`. Not merged, not deployed. The change adds `PATH: process.env.PATH` to the provider environment in `server/content/mediaProviderContract.test.ts`, as Content Platform commit `6e60602` does. Nothing else from that commit was taken.

Reproduced first: the hermetic standalone run failed with `spawn ffmpeg ENOENT`. This host's only `ffmpeg` on `PATH` is `/usr/local/bin/ffmpeg`, an x86_64 build, and Rosetta is not installed, so after the fix it fails with `spawn Unknown system error -86` (bad CPU type). The `~/.local/bin/ffmpeg` link points at a Nix store path that no longer exists. A native build exists at `/nix/store/4g0p92cxhj4yyhap80i8q0z2i0ba87in-ffmpeg-headless-8.1.3-bin/bin`, and the checks below put it first on `PATH`.

Commands, all on Node 24.22.1 (CI uses Node 20), hermetic flags copied from `npm run test:unit`: the standalone file failed on `68dc6ed` even with the native `ffmpeg` on `PATH`, and passed in 19 of 20 runs with the fix. Run 5 of the first ten stalled in `/usr/bin/say` until the provider's five-minute timeout; 60 `say` calls without the provider, with and without `PATH`, did not stall. `npm run test:unit` with the native `ffmpeg` first: 1325 tests, 1324 pass, 0 fail, 1 skipped. `tsc --noEmit` failed at `server/content/voiceEval.ts(217,23)` on `68dc6ed`, which is why Actions failed there. That is fixed on main at `876b774`, in its own change, and this branch is rebased on it. `make test-db` and Playwright were not run locally.

Next action: merge this change.

## Current session, UI modernization

Merged to `origin/main` at `9405ff0` on 2026-11-29. Local `make e2e` on Node 20: 273 passed, 3 failed, 1 flaky, 2 skipped. The calendar contrast failures were the scroll region `.overflow-auto.p-4` on the Calendar tab; the follow-up gives that region `tabIndex={0}` and the spec then passed 5/5. Discover intake failed with `no_sourced_evidence` while the server logged that provider `default` had no API key. `e2e/agent-publish.e2e.spec.ts` timed out once and passed on retry. `make e2e-live` was not run. The tree includes the Today layout edits in `client/src/App.tsx` and `client/src/pages/today.tsx`, plus `DESIGN.md` and `docs/ui-modernization/`. It also includes the Phase 24 voice files: `server/content/style.ts`, `styleService.ts`, `style.test.ts`, `voiceRubric.ts`, `voiceCorpus.ts`, `voiceEval.ts`, `voiceComparison.ts`, `voiceProposal.ts` and their tests, `server/content/routes.ts`, `server/agent/tools.ts`, `docs/product-discovery/PHASE-24-VOICE.md`, and `voice-corpus.import.json`. Do not deploy. Do not treat Phase 24 as complete. The voice corpus is empty and no spending cap is set.

The dev server for the baseline is `npm run dev` on port 5050, because port 5000 is AirPlay. It used `DOTENV_CONFIG_PATH=/dev/null`, the e2e database `127.0.0.1:5433/contentforge_e2e`, and the placeholder model key. A first process was killed in case it had loaded `.env`. The migrator logged that it applied migrations on that e2e database. Demo seed stayed off. No research query was submitted. No publish was attempted.

Fixture account email `ui-baseline@example.test`. The password is not in the repo. The capture script was deleted after the run.

Read next, in order. `docs/ui-modernization/DECISIONS.md`, `IMPLEMENTATION_STATUS.md`, `END_TO_END_VALIDATION.md`. Manage sits beside "Today's Schedule". The scrollport in `client/src/App.tsx` is `5.5rem` shorter than the viewport. Today has one filled create action. Do not reskin `client/src/index.css`. Do not replace the inset with end-of-page padding. Do not put the three removed create buttons back.

`stash@{0}` `phase-33.7 wip` was not opened. The owner checklist from the CI work is unchanged.

## Current session, Phase 24 voice

Not complete. Read `docs/product-discovery/PHASE-24-VOICE.md`. Generated and human-edited provenance is refused as a voice sample unless `approveAsVoiceSample` is true. That flag does not activate a style profile. The humanizer skill was not wired into generation.

Phase 24B added the corpus import, the measurable evaluation, and the comparison guard. The checked-in corpus has no samples. No model call ran. Node 20 hermetic run of `voiceCorpus.test.ts`, `voiceEval.test.ts`, `voiceComparison.test.ts`, and `voiceRubric.test.ts`: 15 pass, 0 fail. The earlier `style.test.ts` run was 33 pass, 0 fail, and those files were not changed in 24B. The full unit suite and `make test-db` were not re-run. No commit.

## Current session, CI stabilization

Merged to `origin/main` at `747a9667a5fd640ea48659f6f9c9d25a7c85ed0b` ([pull request 9](https://github.com/unplugged-kk/ContentForge/pull/9), 2026-11-28). Branch `work/ci-stabilize`. First fix `6c8b158`. Review follow-up `1e722b4`. Not deployed.

Actions on `aef2e6d` passed twice. Push run [46157258330](https://github.com/unplugged-kk/ContentForge/actions/runs/46157258330): unit 1m11s, database 5m46s, Playwright 5m14s, live e2e 12m27s. Pull-request run [46157261624](https://github.com/unplugged-kk/ContentForge/actions/runs/46157261624) passed the same four jobs. Migration Guard passed. Playwright reported 276 passed, 2 skipped, and 1 flaky (`e2e/agent-publish.e2e.spec.ts` timed out once and passed on retry). Pull request 9 is merged. The owner checklist is what remains.

`origin/main` Actions [46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392) failed unit, database, and Playwright. Live E2E on that run had not finished. Migration Guard [46154619382](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619382) succeeded. Causes and the branch fixes are in [`BUGS.md`](BUGS.md). Decision DEC-14 closes the NULL-row read bridge.

Local evidence before push:

- Node 20.20.2 `npm run test:unit`: 1305 pass, 0 fail, 0 cancelled, 2 skipped.
- `./node_modules/.bin/tsc --noEmit`: exit 0.
- `make test-db` with `TEST_DATABASE_URL` on `127.0.0.1:5434/contentforge_test`: 389 pass, 0 fail, 0 skipped.

Targeted Playwright after `npm run build`, with the test encryption key and empty AI keys: 4 passed, 1 skipped. The skip is YouTube generate-post on `ai_unconfigured`. The Actions run on this branch is the acceptance. Do not call CI green from the local counts.

`stash@{0}` `phase-33.7 wip` was not opened.

## Current session, TypeScript check

Written 2026-12-18. Branch `inf/fix-voiceeval-map-iterator-type-error-on-main-4621`, one commit on `68dc6ed`. Not merged, not deployed. The change wraps the iterator in `repeatedTrigrams` (`server/content/voiceEval.ts`) as `Array.from(counts.values())`, the same fix Content Platform commit `6e60602` made. Nothing else from that commit was taken, and `tsconfig.json` is unchanged.

Reproduced first: `npm run check` on `68dc6ed` exited 2 with `voiceEval.ts(217,23): error TS2802`, the only error. After the change it exits 0. A scratch script ran `evaluateVoiceDraft` on three drafts and matched values worked out by hand (`shipped the fix` repeated three times gives 3, six distinct words gives 0, empty gives 0). `npm run test:unit` on Node 24.22.1, not Node 20: 1325 tests, 1323 pass, 1 fail, 1 skipped. The failure is the macOS speech test (`spawn ffmpeg ENOENT`), which the speech-test branch fixes and which skips off macOS. `make test-db` and Playwright were not run here. Actions on the pull request is the acceptance.

Merge order does not matter. This branch and the speech-test branch edit the same three docs in different places. If the second to merge conflicts, keep both sections.

## Owner-only NULL user_id backfill

The agent does not run this. There is no migration that assigns these rows on deploy. Expected row count is unknown until the owner runs the read-only count. Do not invent the count.

Scope. Rows in public tables whose `user_id` column is nullable and currently NULL. Those rows are hidden from every signed-in user (DEC-14). The write assigns them to the single operator so that operator can see their own history.

Preconditions.

- Exactly one operator account. `SELECT id, email FROM users ORDER BY id;` If this returns more than one row, stop.
- A fresh backup of the production database exists, and the owner can name the dump file.
- Application writes are paused for the window.
- The owner has already read the count output and written it down.

Read-only impact. Run this on a backup restore, or with a role that cannot INSERT, UPDATE, or DELETE. It prints one SELECT per nullable `user_id` column. Run those statements. Do not pipe them into a write.

```sql
SELECT format(
  'SELECT %L AS table_name, count(*) AS null_user_rows FROM %I WHERE user_id IS NULL;',
  table_name,
  table_name
)
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name = 'user_id'
  AND is_nullable = 'YES'
ORDER BY table_name;
```

Backup. Take the dump before the write. The rollback after COMMIT is restoring that dump. A later UPDATE cannot reconstruct which rows had been NULL if anything else wrote during the window.

Transaction. Replace `:founder` with the single id from the users query. Include only tables whose count the owner accepts. Keep the transaction open until the verification counts are zero.

```sql
BEGIN;
-- UPDATE <table> SET user_id = :founder WHERE user_id IS NULL;
-- one statement per accepted table
-- then the verification query below
-- ROLLBACK until the counts match the written record
-- COMMIT only then
```

Verification. For each updated table:

```sql
SELECT count(*) FROM <table> WHERE user_id IS NULL;
```

Zero is the expected result. Also confirm a second user, if one is created later, still receives 404 for those rows. The owner-isolation test already pins that 404.

Owner execution. The owner runs the count, records it, pauses writes, takes the backup, runs the transaction, verifies, and commits. Paste the counts and the commit time into the pilot notes. The agent does not connect to production for this.

## What the previous product session left

Pull request 7 merged to `origin/main` at `ae8ced2`. It contains the productization increments, the security fixes, and the CI jobs. Actions run [46132320299](https://github.com/unplugged-kk/ContentForge/actions/runs/46132320299) then failed unit, database, Playwright, and live e2e. Migration Guard run [46132320278](https://github.com/unplugged-kk/ContentForge/actions/runs/46132320278) succeeded.

The Nov 27 status files still say the work lives only on `work/productization-mvp` and that CI has not run. Both statements are stale. Current truth is [`STATUS.md`](STATUS.md).

## What this session did

Inspected git, the doc index, product-discovery records, pull request 7, and the Actions logs. Did not change application code. Did not run the test suites. Did not push.

Added the agent context pages and `script/agent-context.sh` on `docs/agent-governance`, starting at `ba2af6e`. Moved the 2026-11-11 handover to `docs/archive/` and left a pointer. Application code is unchanged from `ae8ced2`. `git log origin/main..HEAD` is the full docs range. Do not treat one SHA as the only commit.

An independent review the same day checked the claims against git and Actions. It was a real subagent pass, not a self-check. It found four problems, and this handover's follow-up fixes them:

- Status named `ba2af6e` as if it were the branch tip. Later commits exist. The tip is `git log -1`.
- Status said sync warns whenever HEAD is missing from the file. The script warns only when product paths changed.
- The backlog's numbered follow-ups omitted topic escaping, which `341ef67` does claim.
- Playwright on the main push is 4 failed and 273 passed. Live e2e's 20 failures are not all missing xQuick keys.

Left untouched:

- `site/postiz-*.ts` is committed and still unmounted. The owner asked to land the files that were only on disk.
- `Makefile` test-database targets and `docker-compose.test.yml` were committed after the owner asked to land the local files. They use port 5434 and a zero test key.
- `stash@{0}` on `phase-33.7-discovery-ownership`.
- Other repositories. They are listed in [`PROJECTS_INDEX.md`](PROJECTS_INDEX.md).

## Discoveries that change the next task

- `docs/ROADMAP.md` still leads with CI and Drizzle snapshot repair. Those landed as INC-01 (`bc2c1e4`) and INC-09 (`ab81f35`). The open engineering task is that the new CI jobs fail on `main`.
- Unit CI exits 1 even though the reporter says 0 failed. Nine tests were cancelled. The errors are pending promises in `server/content/videoRepurpose.test.ts`.
- Database CI failed 5 tests. Several say `ENCRYPTION_KEY` or `SESSION_SECRET` must be set. One asserts that legacy NULL-owner rows stay visible.
- Live e2e reported 173 passed and 20 failed, including publication failing because xQuick credentials are missing. That may be an expected fixture gap. It was not re-run locally.
- `PRODUCT_CURRENT_STATE.md` is a baseline of `0dca955`. Export, claim checks, owner credential isolation, and the weekly digest were missing there and are in the merge. Confirm in code before calling a row still broken.

## Next session

1. Pull request 9 is on `main` at `747a966`. The owner checklist is next.
2. Do not deploy. Do not run the NULL backfill.
3. Owner work stays on the Owner checklist in [`CHECKLIST.md`](CHECKLIST.md).

## Commands

```bash
script/agent-context.sh sync
script/agent-context.sh status
script/agent-context.sh handover
```

`make sync`, `make status`, and `make handover` call the same script. `make test-db` runs the database suite against the disposable Postgres on port 5434.
