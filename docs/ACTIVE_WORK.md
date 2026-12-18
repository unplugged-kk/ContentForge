# Active work

This is the register. Read it before starting, and update the row you touched before you stop. `script/agent-context.sh status` prints the table.

A row is current only when its evidence was checked. "Not reconciled" means the git facts were read and the product state was not.

Last verified: 2026-11-29.

| Workstream | Status | Owner | Next action |
|---|---|---|---|
| CF-UI UI modernization | Today has one create action. Owner asked to merge `work/ui-modernize` | This session | Do not redesign unreviewed pages. Do not deploy. |
| CF-VOICE Phase 24 | Not complete. Corpus empty. Comparison blocked. Included in the same merge | This session | Wait for creator samples and a spending cap. Do not generate. |
| CF-CI CI on origin/main | Merged at `747a966` | Owner | Owner checklist. Do not deploy. |
| CF-SPEECH Standalone speech test | One-line test fix on `inf/fix-contentforge-standalone-speech-test-3b05`. Not merged | This session | Review and merge. The `npm run check` failure on `68dc6ed` is fixed on main at `876b774`. |
| CF-PROD Productization | Merged | No active owner | Do not reopen INC-01 to INC-10. |
| CF-M3 Founder pilot | Owner checklist | Owner | Sessions, NULL backfill, restore drill, branch protection, and xQuick terms. Do not deploy. |
| CF-GOV Agent context | Done for this repo | This session, reviewed | Use `script/agent-context.sh sync` before the next task. Next task is CF-CI. |
| CF-TSC TypeScript check on main | One-line fix on `inf/fix-voiceeval-map-iterator-type-error-on-main-4621`. Not merged | This session | Review and merge. Do not deploy. |
| CF-DEFER Jev, MCP, Agent Reach, billing | Deferred | Nobody | Leave them. Decision DEC-08. |
| CF-SITE Marketing site visual match | Inactive | Unassigned | Last measured 46% on 2026-11-11. Recheck only if the owner asks. |
| Video Factory | Not reconciled | Unassigned | Read `~/git/video-factory/AGENTS.md` before any edit. |
| Creative Engineering Hub | Not reconciled | Unassigned | Read that repo's AGENTS.md. Adding a catalog row is not an integration. |
| Artha | Not reconciled | Unassigned | Separate the canonical checkout from the Auth0 and beta checkouts. |
| Hermes Mission Control | Not found as a repo | Unassigned | `~/.hermes` is config, plugins, and skills. No git root. |
| AESP / Agent OS | Not found | Unassigned | No matching directory under the home folder at depth 3 on 2026-11-28. |

## CF-UI

- Objective. A coherent ContentForge interface, grounded in the running app and the reference DESIGN.md files, without a new framework or a copied brand.
- Status. Baseline captured. Today now has one filled create action. Shell inset and Manage placement are in the merge the owner requested. Not deployed.
- Branch. `work/ui-modernize` at `a6395de29878f9fbe3d20eebfee877f5ccadc6cc`. Upstream unset. No new commit.
- Evidence. `docs/ui-modernization/`. After frames: `today-after-actions-dark-1440x900.png`, `1280x800`, `768x1024`, `390x844`.
- Decision so far. Header "Create content" is the only create CTA. Research, Ask Agent, and Capture a link stay. Empty Attention keeps outline "Research a topic".
- Next action. Do not redesign Create, Sources, Agent, Schedule, Insights, Settings, or Providers without a new reviewed defect. Do not deploy.
- Verified. 2026-11-29. Screenshot files exist. Password field in the auth frame is masked.

## CF-VOICE

- Objective. Generated content that follows the creator's voice, without a second generation pipeline.
- Status. Not complete. The style profile, sample analysis, claim check, and human activation path already existed. Generated provenance is refused unless `approveAsVoiceSample` is true. Phase 24B added an empty corpus import, measurable draft statistics, and a two-run comparison plan that refuses a model call. The humanizer skill was not added to generation.
- Branch. `work/ui-modernize`, merged to main at the owner's request on 2026-11-29. Not deployed.
- Evidence. `docs/product-discovery/PHASE-24-VOICE.md` and `voice-corpus.import.json` (`samples` is empty). Hermetic Node 20 run of the voice corpus, eval, comparison, and rubric tests: 15 pass, 0 fail. Earlier style tests: 33 pass, 0 fail. A fixture claim check returned `unsupportedCount` 1. That is not a creator baseline.
- Next action. The owner supplies real samples and a spending cap. Keep activation on `activateStyleProfile`. Do not generate before that.
- Verified. 2026-11-29.

## CF-CI

- Objective. Unit, database, Playwright, and live e2e jobs pass on the main candidate. Credential-gated live checks stay explicit.
- Why. Pull request 7 and pull request 8 left those jobs red on `origin/main`.
- Status. Merged to `origin/main` at `747a9667a5fd640ea48659f6f9c9d25a7c85ed0b` on 2026-11-28.
- Branch. `work/ci-stabilize`, merged.
- Pull request. [9](https://github.com/unplugged-kk/ContentForge/pull/9), merged.
- Latest commit on `origin/main`. `0d67957fc6b06c491e5f9688fb8c1035867ce38a`.
- Fix commit. `6c8b158b1297cd8099db221b57c6c797c30a7dbd` on `work/ci-stabilize`. Review follow-up `1e722b4`. The timeout mock no longer rejects on its own timer, and opportunity artifact lists hide NULL `user_id` rows.
- Done. Node 20 cancel fixed in the test mock. Test encryption key pinned for the suite and set in all four jobs. NULL-owner test expects 404 (DEC-14). RSS fixture sets `user_id`. YouTube missing-key path returns 503 `ai_unconfigured`. Live harness opts into fixture credentials and trusted automation for its own process.
- Remaining. Owner checklist. One Playwright spec, `e2e/agent-publish.e2e.spec.ts`, timed out once and passed on retry. The job was green.
- Files. `server/content/videoRepurpose.test.ts`, `server/testing/hermeticEnv.ts`, `server/content/ownerIsolation.dbtest.ts`, `server/routes.ts`, `e2e/research-intake.e2e.spec.ts`, `e2e/api.e2e.spec.ts`, `script/e2e-live.mjs`, `.github/workflows/e2e.yml`. See [`BUGS.md`](BUGS.md).
- Risk. A local pass is not the Actions result. `npm run test:db` without `TEST_DATABASE_URL` skips suites and still exits 0. `make test-db` sets the URL.
- Next action. Owner checklist. Do not deploy. Do not publish.
- Verified. 2026-11-28. Push run [46157258330](https://github.com/unplugged-kk/ContentForge/actions/runs/46157258330) and pull-request run [46157261624](https://github.com/unplugged-kk/ContentForge/actions/runs/46157261624) on `aef2e6d`: unit, database, Playwright, and live e2e all passed. Migration Guard passed. Playwright was 276 passed, 2 skipped, 1 flaky.

## CF-SPEECH

- Objective. The standalone `server/content/mediaProviderContract.test.ts` speech test passes on a macOS host that has a working `ffmpeg`.
- Why. The test built the macOS Say provider without `PATH`. The provider forwards only `PATH`, `HOME` and `TMPDIR` to its children, so `ffmpeg` was not found (`spawn ffmpeg ENOENT`). Content Platform commit `6e60602` added `PATH: process.env.PATH` to the same call.
- Status. Fixed on the branch below with that one line. Not merged.
- Branch. `inf/fix-contentforge-standalone-speech-test-3b05`, one commit on top of `68dc6ed`.
- Done. Failure reproduced on `68dc6ed`, then 19 of 20 standalone runs passed with the line. The twentieth stalled in macOS `say` for the provider's five-minute timeout. Sixty `say` calls outside the test did not stall.
- Remaining. Nothing in code. `npm run check` failed on `68dc6ed` at `server/content/voiceEval.ts(217,23)` (a `Map` iterator under the default TypeScript target), so the Unit Tests and E2E Tests jobs failed before any test ran. That is fixed separately on main at `876b774` (CF-TSC), and this branch is rebased on it.
- Risk. The speech test skips off macOS, so Actions never runs it. A host with only an x86_64 `ffmpeg` and no Rosetta fails with `spawn Unknown system error -86` after this fix.
- Next action. Merge. Do not deploy.
- Verified. 2026-12-18, local run on Node 24.22.1, not Node 20.

## CF-PROD

- Objective. Research to an approved export, with owner-scoped credentials and a repaired Drizzle snapshot chain.
- Why. That was the M1 and M2 productization milestone.
- Status. Merged. Not verified by CI.
- Owner. Wayfinder and Poteto mode during 2026-11-27. No active owner now.
- Branch. `work/productization-mvp`, merged. Tip of that branch is `2c4e17d`, parent of the merge.
- Pull request. 7.
- Latest commit. `ae8ced2`.
- Done. INC-01 through INC-10, commit `341ef67` (edit re-audit, claim prompt hint, topic escaping, legacy schedule owner, offboarding utility, style-profile index parity), security commits `203a95d` and `b762d54`, CI wiring commit `2c4e17d`.
- Remaining. CF-CI. Owner actions in [`product-discovery/STATUS.md`](product-discovery/STATUS.md) that are still open: branch protection, one restore drill, xQuick terms before live X, M3 sessions.
- Risk. [`product-discovery/PRODUCT_CURRENT_STATE.md`](product-discovery/PRODUCT_CURRENT_STATE.md) describes the pre-merge tree. Rebuilding those "missing" features would duplicate merged work.
- Next action. None on this row. Move to CF-CI.
- Verified. 2026-11-28, `git log origin/main` and `gh pr view 7`.

## CF-M3

- Objective. The founder runs the five-session export-first check in [`product-discovery/PILOT_RUNBOOK.md`](product-discovery/PILOT_RUNBOOK.md).
- Status. Blocked on the owner. Not started in this session.
- Next action. Owner decides if red CI blocks session 1.
- Verified. 2026-11-28, runbook file present. Sessions not executed.

## CF-TSC

- Objective. `npm run check` exits 0 on main, so the Unit Tests and E2E Tests jobs reach their test steps.
- Why. On `68dc6ed`, `tsc` failed at `server/content/voiceEval.ts(217,23)` (TS2802). `tsconfig.json` sets no `target`, so `for...of` over `counts.values()` is refused. Both jobs stopped at "TypeScript check" and no hermetic unit test ran.
- Status. Fixed on the branch below. Not merged.
- Branch. `inf/fix-voiceeval-map-iterator-type-error-on-main-4621`, one commit on top of `68dc6ed`.
- Done. `repeatedTrigrams` in `server/content/voiceEval.ts` iterates `Array.from(counts.values())`. This is the same change as Content Platform commit `6e60602`. `tsconfig.json` is unchanged. `tsc` reports no other iterator error in the files it checks (it excludes `*.test.ts`).
- Remaining. Actions on the pull request. The speech test fix is a separate branch.
- Risk. Low. The loop counts values above 1 and returns the same number. A later `for...of` over a `Map` or `Set` fails the same way until the target changes.
- Next action. Merge. Do not deploy.
- Verified. 2026-12-18, Node 24.22.1. `npm run check` exit 2 with one error before, exit 0 after. `npm run test:unit`: 1325 tests, 1323 pass, 1 fail (macOS speech test, separate branch), 1 skipped.

## CF-GOV

- Objective. Any agent can see what is being built, what is done, what is current, and what not to change, without asking the owner.
- Status. Done for ContentForge. Other repositories are indexed only.
- Done. Discovery, the register, and commit `ba2af6e`. An independent review on 2026-11-28 checked the claims against git and Actions. It caught a stale SHA, a stale sync-warning sentence, a missing topic-escape note, and the Playwright count. Those corrections are in the follow-up commits. `git log origin/main..HEAD` lists them.
- Remaining. Nothing on this row. Do not edit the other repositories from here.
- Files. `docs/STATUS.md`, `docs/ACTIVE_WORK.md`, `docs/HANDOVER.md`, `AGENTS.md`, `script/agent-context.sh`.
- Next action. Reviewer checks every status claim against `git` and the Actions run. Then mark this row done or list the misses.
- Verified. 2026-11-28.

## Other repositories

Facts only. Detail and the adopt steps are in [`PROJECTS_INDEX.md`](PROJECTS_INDEX.md). None of these trees were edited.

| Checkout | Branch | Commit | Dirty entries | Date |
|---|---|---|---|---|
| `~/git/video-factory` | `feat/p1-1-lookmap` | `849ea6a` | 2 | 2026-11-20 |
| `~/git/video-factory-phase2-foundation` | `main` | `8709b0b` | 0 | 2026-11-24 |
| `~/git/creative-engineering-hub` | `main` | `ad1e133` | 3 | 2026-11-11 |
| `~/git/artha` | `codex/beta-translations` | `ef6bfbf69` | 4 | 2026-11-18 |
| `~/git/artha-beta` | `release/personal-beta-2026-11-2x` | `15520e799` | 0 | 2026-11-22 |
| `~/git/artha-auth0` | `feat/auth0-integration` | `a4a60b351` | 3 | 2026-11-18 |
