# Bugs

Open items have evidence from 2026-11-28. Older defects that pull request 7 claims to have fixed are not listed as open. Confirm in the code before you reopen one. The pre-merge list is [`product-discovery/PRODUCT_CURRENT_STATE.md`](product-discovery/PRODUCT_CURRENT_STATE.md).

## BUG-1 Unit CI exits 1 with zero reported failures

- Severity. High. `main` does not have a green unit gate until the fix branch is merged and its Actions run is green.
- Where. [Run 46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392), job Unit Tests, commit `0d67957`. Same cancel on [run 46132320299](https://github.com/unplugged-kk/ContentForge/actions/runs/46132320299) at `ae8ced2`.
- What the log shows. `# pass 1296`, `# fail 0`, `# cancelled 9`, exit 1. All nine are `cancelledByParent` in `server/content/videoRepurpose.test.ts`, starting at the process-timeout case. Message: `Promise resolution is still pending but the event loop has already resolved`.
- Cause. The mock waits on `AbortSignal.timeout()`. That signal does not keep the Node 20 event loop alive, so the runner cancels the file when the loop goes idle. Node 24 happens to let the abort fire. Supported runtime is Node 20 (`package.json` engines, `Dockerfile`).
- Fix on `work/ci-stabilize`. The test mock keeps a ref'd timer so the Node 20 event loop stays alive. Only the abort listener rejects with `AbortError`. If the timer fires, the test fails. Production `server/content/videoRepurpose.ts` is unchanged.
- Evidence. Node 20.20.2, full `npm run test:unit` before the review follow-up: 1305 pass, 0 fail, 0 cancelled, 2 skipped. After the follow-up, the file alone: 16 pass, 0 cancelled. The timeout case finished in about 22ms, so the signal fired.
- Status. Closed on `aef2e6d`. Unit job passed on [run 46157258330](https://github.com/unplugged-kk/ContentForge/actions/runs/46157258330) and [run 46157261624](https://github.com/unplugged-kk/ContentForge/actions/runs/46157261624).

## BUG-2 Database CI, five failures

- Severity. High.
- Where. Same runs, job DB Integration Tests. On `0d67957` the job failed. On `ae8ced2` the count was 384 pass, 5 fail.
- Two causes, separate.
- Encryption. `script/test-db-guard.ts` pins `ENCRYPTION_KEY` in a process that exits before the suite. CI never set the variable. `encryptSecret` then throws `ENCRYPTION_KEY or SESSION_SECRET must be set`. YouTube OAuth and legacy route isolation died on that throw.
- NULL rows. The owner-isolation test expected HTTP 200 for a legacy artifact with `user_id` NULL. The route returns 404. That 404 is the isolation rule. `isForeignRow` is true when `row.userId !== ownerId`, and NULL fails that match. Returning 200 would let every signed-in user read unowned rows.
- Fix on `work/ci-stabilize`. `server/testing/hermeticEnv.ts` pins the 32-zero-byte test key when the variable is unset. The database job in `.github/workflows/e2e.yml` sets the same key. The test now expects 404 for owner A and owner B. `GET /api/opportunities/:id/artifacts` and the story opportunity list drop rows that fail `isForeignRow`, so a NULL artifact is not returned through the parent the caller owns. Decision DEC-14. Production still refuses to boot without `ENCRYPTION_KEY`.
- Evidence. `make test-db` on `127.0.0.1:5434/contentforge_test` with `TEST_DATABASE_URL` set: 389 pass, 0 fail, 0 skipped. After the list filter, `ownerIsolation.dbtest.ts`: 5 pass, 0 fail. The legacy id is absent from owner A's artifact list, and A's own artifact is still present.
- Status. Closed on `aef2e6d`. The database job passed on both runs above. The production NULL backfill is an owner step, not this bug.

## BUG-3 Playwright e2e on main

- Severity. High for the gate. Four failures, four causes.
- Where. [Run 46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392) and [run 46132320299](https://github.com/unplugged-kk/ContentForge/actions/runs/46132320299). Playwright: 4 failed, 1 flaky, 273 passed.
- `e2e/research-intake.e2e.spec.ts`. The RSS fixture insert omitted `user_id`. Research loads feeds with `eq(rssSources.userId, ctx.userId)`, so the row was invisible and the job ended `no_sourced_evidence`. Fixture defect. The spec now reads `/api/auth/me` and inserts that id. The spec runs in the authenticated Playwright project.
- `e2e/security-secret-exposure.e2e.spec.ts` lines 61 and 122. Production boot refused to start because `ENCRYPTION_KEY` was unset (`ENCRYPTION_KEY must be set in production`). The Playwright job now sets the same 32-zero-byte test key. Production startup is unchanged.
- `e2e/api.e2e.spec.ts` generate-post. No `AI_API_KEY` in CI. The route caught the missing-key error and returned a generic 500, so the skip regex never matched. The route now returns 503 `{ code: "ai_unconfigured" }` only when the message starts with `No API key for provider `. The body does not name the env var. The spec skips on that code. Any other non-OK response still fails.
- `e2e/agent-publish.e2e.spec.ts` timed out once and was flaky. Not one of the four hard failures. Watch it on the next run.
- Evidence. After `npm run build`, with the test encryption key and empty AI keys, those four cases were 4 passed and 1 skipped. The skip is generate-post on `ai_unconfigured`. The server log showed `No API key for provider "default"`.
- Status. Closed on `aef2e6d`. Playwright passed: 276 passed, 2 skipped, 1 flaky. The flake is `e2e/agent-publish.e2e.spec.ts`, a 180s timeout that recovered on retry. The job was green. It is not a new product defect.

## BUG-4 Live e2e, 20 of 193 checks failed

- Severity. Medium. These are not one defect.
- Where. [Run 46132320299](https://github.com/unplugged-kk/ContentForge/actions/runs/46132320299), job Live E2E. `173 passed, 20 failed`. The live job on `0d67957` ([run 46154619392](https://github.com/unplugged-kk/ContentForge/actions/runs/46154619392)) had not finished when this was written. Classify again if that log disagrees.
- Missing xQuick credentials, the pinned-revision publish check, unknown-result timeouts, and `reading 'id'` on reconciliation. The harness pointed X, LinkedIn, Threads, and Instagram at the local fixture, but `isEnvCredentialFallbackAllowed` ignores env tokens for a real owner unless `ALLOW_ENV_CHANNEL_FALLBACK=1` (and `ALLOW_ENV_XQUICK_FALLBACK=1` for X). The registered owner has no connected account, so the worker had no credential and later reads saw no publication row. Fixture and configuration. `script/e2e-live.mjs` now sets those two flags on the spawned process only. Production defaults stay off. No real provider key was added.
- Trusted-automation 403. The scenario is written to complete a trusted run. The server correctly returns 403 when `ALLOW_TRUSTED_AUTOMATION` is unset. Expected authorization with the flag off. The harness now sets the flag for that process, which is the existing opt-in (DEC-07). The production default stays off. This is not a bypass of the check.
- Fixture analytics did not persist likes. Not separately fixed. Re-check on the next live run. It may be a cascade of the unpublished result.
- Threads, Instagram image, carousel, reel, and their performance-signal checks. Timeouts in the same credential-fallback class. Re-check after the flag. Do not add real tokens.
- F2 provider-grant timeout. Not classified beyond the log line. Re-read if it remains after the env fix.
- Status. Closed on `aef2e6d`. Live e2e passed in 12m27s on the push run and 11m24s on the pull-request run. No remaining failure was left unclassified. Do not add real xQuick keys.

## Not a bug, do not "fix" by deleting

- `site/postiz-*.ts` is committed and unmounted. Deleting it is an owner decision.
- Local `main` behind `origin/main`. Fast-forward after fetch.
- Node 20 deprecation warning on GitHub Actions runners. Warning only.
