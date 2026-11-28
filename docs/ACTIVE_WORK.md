# Active work

This is the register. Read it before starting, and update the row you touched before you stop. `script/agent-context.sh status` prints the table.

A row is current only when its evidence was checked. "Not reconciled" means the git facts were read and the product state was not.

Last verified: 2026-11-28.

| Workstream | Status | Owner | Next action |
|---|---|---|---|
| CF-CI CI on origin/main | Green on `work/ci-stabilize` at `aef2e6d`. Not merged. | Owner | Review pull request 9. Merge is the owner's decision. |
| CF-PROD Productization | Merged. Fix-branch CI is green. `origin/main` is still the red tip. | No active owner | Do not reopen INC-01 to INC-10. |
| CF-M3 Founder pilot | Owner checklist | Owner | Branch CI no longer blocks the sessions. Merge, the backfill, and the other owner steps stay with the owner. |
| CF-GOV Agent context | Done for this repo | This session, reviewed | Use `script/agent-context.sh sync` before the next task. Next task is CF-CI. |
| CF-DEFER Jev, MCP, Agent Reach, billing | Deferred | Nobody | Leave them. Decision DEC-08. |
| CF-SITE Marketing site visual match | Inactive | Unassigned | Last measured 46% on 2026-11-11. Recheck only if the owner asks. |
| Video Factory | Not reconciled | Unassigned | Read `~/git/video-factory/AGENTS.md` before any edit. |
| Creative Engineering Hub | Not reconciled | Unassigned | Read that repo's AGENTS.md. Adding a catalog row is not an integration. |
| Artha | Not reconciled | Unassigned | Separate the canonical checkout from the Auth0 and beta checkouts. |
| Hermes Mission Control | Not found as a repo | Unassigned | `~/.hermes` is config, plugins, and skills. No git root. |
| AESP / Agent OS | Not found | Unassigned | No matching directory under the home folder at depth 3 on 2026-11-28. |

## CF-CI

- Objective. Unit, database, Playwright, and live e2e jobs pass on the main candidate. Credential-gated live checks stay explicit.
- Why. Pull request 7 and pull request 8 left those jobs red on `origin/main`.
- Status. Green on `work/ci-stabilize` at `aef2e6d`. Not merged. `origin/main` is still `0d67957`.
- Branch. `work/ci-stabilize`. Do not commit on `main`.
- Pull request. Draft [9](https://github.com/unplugged-kk/ContentForge/pull/9). Do not merge without the owner.
- Latest commit on `origin/main`. `0d67957fc6b06c491e5f9688fb8c1035867ce38a`.
- Fix commit. `6c8b158b1297cd8099db221b57c6c797c30a7dbd` on `work/ci-stabilize`. Review follow-up `1e722b4`. The timeout mock no longer rejects on its own timer, and opportunity artifact lists hide NULL `user_id` rows.
- Done. Node 20 cancel fixed in the test mock. Test encryption key pinned for the suite and set in all four jobs. NULL-owner test expects 404 (DEC-14). RSS fixture sets `user_id`. YouTube missing-key path returns 503 `ai_unconfigured`. Live harness opts into fixture credentials and trusted automation for its own process.
- Remaining. Owner merge of pull request 9, then the owner checklist. One Playwright spec, `e2e/agent-publish.e2e.spec.ts`, timed out once and passed on retry. The job was green.
- Files. `server/content/videoRepurpose.test.ts`, `server/testing/hermeticEnv.ts`, `server/content/ownerIsolation.dbtest.ts`, `server/routes.ts`, `e2e/research-intake.e2e.spec.ts`, `e2e/api.e2e.spec.ts`, `script/e2e-live.mjs`, `.github/workflows/e2e.yml`. See [`BUGS.md`](BUGS.md).
- Risk. A local pass is not the Actions result. `npm run test:db` without `TEST_DATABASE_URL` skips suites and still exits 0. `make test-db` sets the URL.
- Next action. Owner reviews pull request 9. Do not merge from this session. Do not deploy.
- Verified. 2026-11-28. Push run [46157258330](https://github.com/unplugged-kk/ContentForge/actions/runs/46157258330) and pull-request run [46157261624](https://github.com/unplugged-kk/ContentForge/actions/runs/46157261624) on `aef2e6d`: unit, database, Playwright, and live e2e all passed. Migration Guard passed. Playwright was 276 passed, 2 skipped, 1 flaky.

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
