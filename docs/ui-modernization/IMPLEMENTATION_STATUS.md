# Implementation status

Updated 2026-11-29. The work started from `a6395de29878f9fbe3d20eebfee877f5ccadc6cc` on `work/ui-modernize`. The owner asked to merge that branch into main.

## This continuation

Product decision. Today has one filled create action, the header "Create content" button. Research, Ask Agent, and Capture a link stay. Empty Attention keeps outline "Research a topic" only while Attention is empty.

Files changed for that decision:

- `client/src/pages/today.tsx`
- `e2e/today-schedule.e2e.spec.ts` Journey H now fails if the three removed create controls return

Earlier edits included in the same merge:

- `client/src/App.tsx` scrollport inset
- Manage placement in `client/src/pages/today.tsx`
- `DESIGN.md` and the docs under `docs/ui-modernization/`

## Tests

Node 20.20.2 from `/tmp/node-v20.20.2-darwin-arm64`. Not Node 24.

| Check | Result |
|---|---|
| `npm run test:unit` | 1305 pass, 1 fail, 0 cancelled, 1 skipped. The failure is `produces and validates real local speech` in `server/content/mediaProviderContract.test.ts`: `spawn ffmpeg ENOENT`. It does not touch Today or the shell. It was not changed. |
| `make test-db` | 389 pass, 0 fail, 0 skipped. Database `127.0.0.1:5434/contentforge_test`. |
| `e2e/accessibility.e2e.spec.ts`, `e2e/dialog-focus.e2e.spec.ts`, `e2e/today-schedule.e2e.spec.ts` | 37 passed, including the safe-area assertion on `button-quick-capture`. |
| Journey H again after the absence assertions | 2 passed (setup + Journey H). |

Playwright used the production bundle from `npm run build` on Node 20, `DATABASE_URL=postgresql://e2e:e2e@127.0.0.1:5433/contentforge_e2e`, `DOTENV_CONFIG_PATH=/dev/null`, and the test encryption key. Not the operator database.

## Screenshots

After frames, empty account, dark:

- `baseline-screenshots/today-after-actions-dark-1440x900.png`
- `baseline-screenshots/today-after-actions-dark-1280x800.png`
- `baseline-screenshots/today-after-actions-dark-768x1024.png`
- `baseline-screenshots/today-after-actions-dark-390x844.png`

Before frame for the same empty account: `today-empty-dark-1440x900.png`.

On 1440 the only filled create control is the header. Quick Actions are Research, Ask Agent, and Capture a link. On 390 those three sit below the first screen. The header button is on screen. No horizontal wrap of the header action was seen.

## Known limitations

- Populated, loading, error, and dialog frames were not captured for this change. Journey B still shows a review-needed artifact and opens `/create?artifact=…`.
- Light mode was not recaptured.
- The unit failure needs `ffmpeg` on the machine. It is outside this UI change.
- The purple mark on `agent-empty-dark-1440x900.png` is still unexplained. No patch.
- Schedule and Insights were looked at only as existing empty baseline frames. They were not edited. Their empty regions are real in those frames and are not an approved redesign.

## Remaining product decision

No further page redesign is authorized. The next decision, if one is made, should name a defect that is visible in a frame or a failing test. Create, Sources, Agent, Settings, and Providers stay as they are. Schedule and Insights stay as they are until someone reviews their actual frames and names a defect.

## Phase table

| Phase | State |
|---|---|
| 0–4 | Baseline, references, audit, narrowed design, page notes. |
| 5 | Tokens unchanged on purpose. |
| 6 | Manage placement, capture inset, Today create hierarchy. |
| 7 | Accessibility spec passed on the production bundle. Not a full WCAG audit. |
| 8 | Unit suite has one unrelated fail. Database suite passed. Today, dialog-focus, and accessibility Playwright passed. |
| 9 | Not a full product walkthrough. See `END_TO_END_VALIDATION.md`. |
| 10 | No score. Direction review and Today review are recorded in `DECISIONS.md`. |
