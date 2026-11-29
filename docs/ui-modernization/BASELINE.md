# UI baseline

Captured 2026-11-29 on branch `work/ui-modernize` at `a6395de29878f9fbe3d20eebfee877f5ccadc6cc`.

No product code was changed for this capture.

## Environment

- App: `npm run dev` on `http://127.0.0.1:5050`. Port 5000 is macOS AirPlay, so the dev server was not started there.
- Database: the existing Playwright Postgres on `127.0.0.1:5433/contentforge_e2e`. The operator database was not used. The process logged `database migrations applied` and `demo data seed disabled`.
- Credentials: `DOTENV_CONFIG_PATH=/dev/null` plus the non-billing placeholder `sk-cf-e2e-placeholder-not-for-production`. No provider call was made on purpose. An earlier process was stopped because it could have loaded a local `.env`.
- Account: a new local user, display name `Baseline Reviewer`, email `ui-baseline@example.test`. The password is not recorded. The sidebar title `Infra Engineering Lead` is the product default for a new account.
- Theme default: dark (`localStorage` key `theme`, fallback in `client/src/components/theme-provider.tsx`).
- Capture tool: Playwright Chromium from this repo, script run once and then removed so the fixture password is not left in the tree. Viewport sizes were set with `page.setViewportSize`.

## What was captured

Files live in `docs/ui-modernization/baseline-screenshots/`.

| Set | Viewports | Theme | Routes |
|---|---|---|---|
| Auth | 1440×900 | dark (default) | Sign in, Create account |
| Empty workspace | 1440×900, 1280×800, 768×1024, 390×844 | dark | `/today`, `/create`, `/sources`, `/agent`, `/agent/providers`, `/schedule`, `/insights`, `/settings` |
| Empty workspace | 1440×900 | light | the same eight routes |

A fresh account is the empty state. These frames are that state, not a populated workspace.

## Not captured

- Populated research, drafts, queue rows, or analytics. The fixture has none, and none were invented.
- Loading skeletons. Routes settled before a stable loading frame.
- Error states and open dialogs, other than the auth form.
- A second pass that isolates the purple mark over the Agent theme control. It appears only in `agent-empty-dark-1440x900.png`. The Agent header source at that commit shows Providers, a backend select, and Diagnostics. It is recorded as an observation, not as a diagnosed defect.

## What the frames show

- The shell is already a dark operational app. Sidebar, hairline header, blue primary button, Open Sans-like UI type.
- Light mode uses the same layout on a near-white ground. The accent stays blue.
- At 390×844 the sidebar is gone and the header keeps the sidebar trigger and theme control. The blue quick-capture button sits over the lower content.
- Create is a setup form with a long mode strip, not a writing surface.
- Sources leads with a provider notice and a research form.
- Agent is a prompt plus starters, a capability list, and an empty run history.
- Schedule and Insights are honest empty states with a large unused region below.
- Settings is a single column of connection cards. Providers is one long add-provider form.
