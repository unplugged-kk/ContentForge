# End-to-end validation

This is not a full product walkthrough. It is the set of checks run on 2026-11-29 after the Today create-action change.

These checks were run while HEAD was `a6395de29878f9fbe3d20eebfee877f5ccadc6cc`, before the owner asked to merge the branch.

## Environment

- Node 20.20.2 at `/tmp/node-v20.20.2-darwin-arm64/bin/node`.
- Unit tests via `npm run test:unit` on that Node.
- Database tests via `make test-db` against `127.0.0.1:5434/contentforge_test`.
- Playwright against a production bundle. `npm run build`, then `npx playwright test` with `DATABASE_URL=postgresql://e2e:e2e@127.0.0.1:5433/contentforge_e2e`, `DOTENV_CONFIG_PATH=/dev/null`, and the test encryption key. Port 4173. Not the operator database. Not port 5000.

Visual frames for Today were taken from the dev server on port 5050, the same empty account as the baseline.

## Results

| Check | Result |
|---|---|
| `npm run test:unit` | 1305 pass, 1 fail, 1 skipped. Fail: `server/content/mediaProviderContract.test.ts` "produces and validates real local speech", `spawn ffmpeg ENOENT`. Not caused by the Today edit. |
| `make test-db` | 389 pass, 0 fail, 0 skipped. |
| Accessibility spec | Passed, including the capture button safe-area classes. |
| Dialog-focus spec | Passed. 5 tests. |
| Today and schedule spec | Passed, including Journey B (review handoff) and Journey H (mobile, no horizontal scroll, removed create controls stay absent). |
| Combined Playwright run | 37 passed. |
| Journey H rerun after the absence assertions | 2 passed. |

## Not run

Authentication beyond the Playwright setup user. Sources research. A content opportunity. Draft save. Publishing. Insights with numbers. Agent task execution. Theme switching as a scripted workflow. Populated Today screenshots. Loading and error screenshots.

## Screenshots

After, dark, empty account:

- `baseline-screenshots/today-after-actions-dark-1440x900.png`
- `baseline-screenshots/today-after-actions-dark-1280x800.png`
- `baseline-screenshots/today-after-actions-dark-768x1024.png`
- `baseline-screenshots/today-after-actions-dark-390x844.png`

## Accessibility

The accessibility spec passed on the routes it already covers, including the safe-area assertion. That is not a separate WCAG audit of the Today change.

## Known limitations

`ffmpeg` is missing on this machine, so one unit test fails. The shell inset and the Today hierarchy were not the subject of a full multi-page workflow run.
