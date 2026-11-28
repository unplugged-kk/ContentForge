# ContentForge status

Verified 2026-11-28 from `git` and GitHub Actions. This file is the current snapshot. If it disagrees with an older doc, trust this file for "where we are" and the older doc for history.

`script/agent-context.sh sync` prints the branch. It warns only when commits since `origin/main` change a product path and this file does not mention that commit.

## Product tip

- `origin/main` is `0d67957fc6b06c491e5f9688fb8c1035867ce38a`, the merge of pull request 8. Pull request 7 remains `ae8ced249b48b64551d8a1776bdc4cba19eb289d`.
- Actions on that tip: [run 46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392). Unit, database, and Playwright failed. Live E2E was still running when this page was written. Migration Guard [46154619382](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619382) succeeded.
- The fix branch is `work/ci-stabilize` at `aef2e6d`, cut from `0d67957`. `6c8b158` is the first fix. The review follow-up is `1e722b4`. It is not merged.
- Actions on `aef2e6d` passed. Push run [46157258330](https://github.com/unplugged-kk/ContentForge/actions/runs/46157258330) and pull-request run [46157261624](https://github.com/unplugged-kk/ContentForge/actions/runs/46157261624): unit, database, Playwright, and live e2e all succeeded. Migration Guard also passed. `origin/main` is still the older red tip until the owner merges [pull request 9](https://github.com/unplugged-kk/ContentForge/pull/9).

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

## Working tree at discovery

`site/postiz-*.ts` is committed and still not mounted. It is an older marketing-site variant. The live pages are `site/home.ts` and `site/agent.ts`.

`make test-db` and `docker-compose.test.yml` are committed on this branch. They start a disposable Postgres on `127.0.0.1:5434` and pass a test encryption key into Playwright and live e2e. That key is 32 zero bytes, the same value the test isolation code already pins. It is not a production secret.

`stash@{0}` is still `On phase-33.7-discovery-ownership: phase-33.7 wip`. It was not opened.

## Done, current, blocked

Done means merged, not "CI is green".

- Merged: productization increments INC-01 through INC-10, the six backlog gaps in `341ef67`, and the security commits `203a95d` and `b762d54`. Detail is in [`product-discovery/BACKLOG.md`](product-discovery/BACKLOG.md).
- Current: `CF-CI` is green on `work/ci-stabilize` at `aef2e6d`. It is not merged. `origin/main` stays red until the owner merges pull request 9.
- Owner checklist, separate from the coding backlog: [`CHECKLIST.md`](CHECKLIST.md). Founder sessions, the NULL `user_id` backfill, one restore drill, branch protection, and xQuick terms. The agent does not run the backfill.
- Deferred: Jev flags, MCP server, Agent Reach, multi-tenant billing. Decision `DEC-08`.
- Inactive: marketing-site visual match. Last number on file is 46% on 2026-11-11 in the root [`../HANDOVER.md`](../HANDOVER.md). Not remeasured.

## Next action

The owner decides whether to merge pull request 9. Do not deploy, and do not publish. Owner steps stay on the owner checklist.

## Docs that are easy to misread

- [`product-discovery/PRODUCT_CURRENT_STATE.md`](product-discovery/PRODUCT_CURRENT_STATE.md) audits `origin/main` at `0dca955`, before pull request 7. Several "missing" rows were the work that later merged.
- [`archive/HANDOVER-2026-11-11.md`](archive/HANDOVER-2026-11-11.md) and [`ROADMAP.md`](ROADMAP.md) still describe `P0-1` and `P0-2` as the next task. Those two items landed later as INC-01 and INC-09. The later product items in that roadmap stay, unless `DEC-08` defers them.
- [`CAPABILITY_MATRIX.md`](CAPABILITY_MATRIX.md) was last fully reconciled on 2026-11-11.
- [`DB_MIGRATION_WORKFLOW.md`](DB_MIGRATION_WORKFLOW.md) still mentions Railway. The Makefile says there is no Railway. Workflows in git are only `e2e.yml` and `migration-guard.yml`.
