# ContentForge status

Verified 2026-11-29 for the UI branch, and 2026-11-28 for CI. This file is the current snapshot. If it disagrees with an older doc, trust this file for "where we are" and the older doc for history.

## UI modernization

- Merged to `origin/main` at `9405ff0` on 2026-11-29. Not deployed. A follow-up makes the calendar scroll region keyboard-focusable after the local Playwright run.
- Baseline, audit, and a proposed design direction are in `docs/ui-modernization/` and root `DESIGN.md`.
- Product edits: the capture-button scrollport inset in `client/src/App.tsx`, Manage beside Today's Schedule, and one header create action on Today. Tokens are unchanged.
- Phase 24 voice is in the same merge and is not complete. See `docs/product-discovery/PHASE-24-VOICE.md`. The corpus file has no samples. Live comparison is blocked until the owner supplies writing, a price, a spending cap, and provider approval.

`script/agent-context.sh sync` prints the branch. It warns only when commits since `origin/main` change a product path and this file does not mention that commit.

## Product tip

- `origin/main` is `747a9667a5fd640ea48659f6f9c9d25a7c85ed0b`, the merge of [pull request 9](https://github.com/unplugged-kk/ContentForge/pull/9) on 2026-11-28. Pull request 8 remains `0d67957`. Pull request 7 remains `ae8ced2`.
- Actions on that tip: [run 46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392). Unit, database, and Playwright failed. Live E2E was still running when this page was written. Migration Guard [46154619382](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619382) succeeded.
- The CI fixes landed in that merge. First fix `6c8b158`. Review follow-up `1e722b4`. Branch tip that was merged: `a8db37e`.
- Actions on `aef2e6d` and again on `a8db37e` passed unit, database, Playwright, live e2e, and Migration Guard. The push run for `a8db37e` is [46158494302](https://github.com/unplugged-kk/ContentForge/actions/runs/46158494302). The pull-request run is [46158500124](https://github.com/unplugged-kk/ContentForge/actions/runs/46158500124).
- Actions on `68dc6ed` ([run 46242502312](https://github.com/unplugged-kk/ContentForge/actions/runs/46242502312)): Unit Tests and E2E Tests failed at "TypeScript check", so the hermetic unit tests did not run. Database tests, Live E2E and Migration Guard passed. The cause is `server/content/voiceEval.ts(217,23)`, not the speech test.

## Standalone speech test

`server/content/mediaProviderContract.test.ts` "produces and validates real local speech" now passes `PATH` to the macOS Say provider, which forwards only `PATH`, `HOME` and `TMPDIR` to `say` and `ffmpeg`. Before, it failed with `spawn ffmpeg ENOENT`. It skips off macOS, so Actions does not run it. Branch `inf/fix-contentforge-standalone-speech-test-3b05`, not merged. Verified 2026-12-18 on Node 24.22.1 with an arm64 `ffmpeg` first on `PATH`: 19 of 20 standalone runs passed, and one stalled in `say`. `npm run test:unit`: 1325 tests, 1324 pass, 0 fail, 1 skipped.

## Tests

Local evidence is on `work/ci-stabilize` before that branch was pushed. Actions on the branch is the gate. A local pass does not close CF-CI.

| Check | Evidence | Result |
|---|---|---|
| `npm run test:unit` on Node 20.20.2 | local binary `/tmp/node-v20.20.2-darwin-arm64`, 2026-11-28 | 1305 pass, 0 fail, 0 cancelled, 2 skipped. The nine cancelled tests in `videoRepurpose.test.ts` now finish. |
| `./node_modules/.bin/tsc --noEmit` | same tree | Exit 0. |
| `make test-db` | disposable Postgres `127.0.0.1:5434/contentforge_test`, `TEST_DATABASE_URL` set | 389 pass, 0 fail, 0 skipped. The NULL-owner case expects 404 for both users. |
| Targeted Playwright | research intake, both secret-exposure cases, YouTube generate-post, after `npm run build`, test encryption key, empty AI keys | 4 passed, 1 skipped. The skip is generate-post on `ai_unconfigured`. |
| Unit, database, Playwright, live e2e on `aef2e6d` | [run 46157258330](https://github.com/unplugged-kk/ContentForge/actions/runs/46157258330) and [run 46157261624](https://github.com/unplugged-kk/ContentForge/actions/runs/46157261624) | All four jobs passed. Playwright was 276 passed, 2 skipped, 1 flaky. The flake is `e2e/agent-publish.e2e.spec.ts`, a 180s timeout that recovered on retry. |
| Unit, DB, Playwright on `0d67957` | [run 46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392) | Failed. Those jobs do not contain this branch. |
| Live E2E on `ae8ced2` | [run 46132320299](https://github.com/unplugged-kk/ContentForge/actions/runs/46132320299) | 173 pass, 20 fail. Classified in [`BUGS.md`](BUGS.md). The `0d67957` live job was still running. |
| Migration Guard on `0d67957` | [run 46154619382](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619382) | Success. |

## TypeScript check

`npm run check` (`tsc`) failed on `68dc6ed` with one error, `server/content/voiceEval.ts(217,23)` TS2802. `tsconfig.json` sets no `target`, so `for...of` over a `Map` iterator is refused. `repeatedTrigrams` now loops over `Array.from(counts.values())`, as Content Platform commit `6e60602` does. The count it returns is unchanged. Branch `inf/fix-voiceeval-map-iterator-type-error-on-main-4621`, not merged. Verified 2026-12-18 on Node 24.22.1, not Node 20: `npm run check` exited 2 with that one error before the change and 0 after. `npm run test:unit`: 1325 tests, 1323 pass, 1 fail, 1 skipped. The one failure is the macOS speech test in `server/content/mediaProviderContract.test.ts` (`spawn ffmpeg ENOENT`). It is fixed on the pull request 10 branch and skips off macOS. The Actions run on the pull request is the acceptance.

## Working tree at discovery

`site/postiz-*.ts` is committed and still not mounted. It is an older marketing-site variant. The live pages are `site/home.ts` and `site/agent.ts`.

`make test-db` and `docker-compose.test.yml` are committed on this branch. They start a disposable Postgres on `127.0.0.1:5434` and pass a test encryption key into Playwright and live e2e. That key is 32 zero bytes, the same value the test isolation code already pins. It is not a production secret.

`stash@{0}` is still `On phase-33.7-discovery-ownership: phase-33.7 wip`. It was not opened.

## Done, current, blocked

Done means merged, not "CI is green".

- Merged: productization increments INC-01 through INC-10, the six backlog gaps in `341ef67`, and the security commits `203a95d` and `b762d54`. Detail is in [`product-discovery/BACKLOG.md`](product-discovery/BACKLOG.md).
- Current: `CF-CI` is merged to `origin/main` at `747a966`. The owner checklist is the remaining work.
- Owner checklist, separate from the coding backlog: [`CHECKLIST.md`](CHECKLIST.md). Founder sessions, the NULL `user_id` backfill, one restore drill, branch protection, and xQuick terms. The agent does not run the backfill.
- Deferred: Jev flags, MCP server, Agent Reach, multi-tenant billing. Decision `DEC-08`.
- Inactive: marketing-site visual match. Last number on file is 46% on 2026-11-11 in the root [`../HANDOVER.md`](../HANDOVER.md). Not remeasured.

## Next action

Owner checklist in [`CHECKLIST.md`](CHECKLIST.md). Do not deploy, and do not publish.

## Docs that are easy to misread

- [`product-discovery/PRODUCT_CURRENT_STATE.md`](product-discovery/PRODUCT_CURRENT_STATE.md) audits `origin/main` at `0dca955`, before pull request 7. Several "missing" rows were the work that later merged.
- [`archive/HANDOVER-2026-11-11.md`](archive/HANDOVER-2026-11-11.md) and [`ROADMAP.md`](ROADMAP.md) still describe `P0-1` and `P0-2` as the next task. Those two items landed later as INC-01 and INC-09. The later product items in that roadmap stay, unless `DEC-08` defers them.
- [`CAPABILITY_MATRIX.md`](CAPABILITY_MATRIX.md) was last fully reconciled on 2026-11-11.
- [`DB_MIGRATION_WORKFLOW.md`](DB_MIGRATION_WORKFLOW.md) still mentions Railway. The Makefile says there is no Railway. Workflows in git are only `e2e.yml` and `migration-guard.yml`.
