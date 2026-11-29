# Current UI audit

Evidence is the baseline set in `BASELINE.md`, plus `client/src/App.tsx`, `client/src/components/app-sidebar.tsx`, `client/src/components/ui-shared/page-header.tsx`, and `client/src/index.css`. Commit `a6395de`.

## Shell

Purpose. Move between Today, Create, Sources, Agent, Schedule, Insights, and Settings, and switch theme.

What is good. Seven destinations, a skip link, a focusable main landmark, `dvh` shell height, a 44px sidebar trigger on coarse pointers, and a theme that persists. Dark and light share the layout. The header stays out of the way.

What is weak. The header holds only the sidebar trigger and the theme control, so page identity lives in `PageHeader`, which then repeats a sticky bar inside the page. The quick-capture button is `fixed` at the bottom right (`client/src/components/quick-capture.tsx`) and covers the last content on the 390×844 Today frame. AI Providers is not in the sidebar. It is reached from Agent.

Preserve. Nav items, legacy redirects in `App.tsx`, skip link, theme key `theme`, quick-capture shortcut, and the route focus move.

Acceptance. At 390×844 the last action on Today, Settings, and Providers is visible above the capture button. Keyboard order still reaches the skip link, the nav, and the page title.

## Today `/today`

Purpose. Show the next useful action.

What is good. Empty copy is specific. Attention, schedule, activity, and four quick actions. Primary action is one blue button.

What is weak. With no data, three dashed boxes repeat "nothing" before the quick actions. The schedule card's Manage control sits on the boundary between the two columns. Nothing on the page is a priority, because a new account has no priority. That is correct. A populated account is not in this baseline.

Preserve. This baseline had four quick actions. The later edit keeps Research, Ask Agent, and Capture a link, and leaves create on the header. Do not add metric tiles. See `DECISIONS.md`.

Acceptance. A populated account shows at most one primary next action, then schedule, then activity. Empty copy stays plain.

## Create `/create`

Purpose. Draft and revise.

What is good. The type choice (Post, Thread, Article, Carousel, Image, Video, Audio) is clear. Starting points exist. The form asks for channel, topic, proof, objective, and audience.

What is weak. The mode strip is a second product: Post and Thread, Hooks, Carousel, Images, Articles, Templates, Formatter, Canned Responses, Chat to Post, YouTube. The writing surface is below the fold. The first screen is a form, so revision, evidence, and preview are not the visual priority.

Preserve. Every mode still has to be reachable. Do not drop YouTube, templates, or the formatter. Do not change the save API.

Acceptance. The draft text is the first large region. Mode tools are a menu, not a ten-item tab bar. Existing create flows still submit.

## Sources `/sources`

Purpose. Find, save, and research material.

What is good. Discover, Saved, and Research are separate. A provider notice says Last 30 days is off and SEO is unconfigured, instead of pretending those tools work. Search, URL, window, and depth are visible.

What is weak. The notice and the form occupy the screen before any source. Secondary links (Ideas, Vault, References, Ingest) are easy to miss. Result layout is not in this baseline because the search was not run. Running it would call providers. It was not run.

Preserve. The provider notice, the search fields, and the view switch. Do not invent source cards.

Acceptance. A result list, when it exists, shows title, freshness, and why it matters, and still fits a filter row. The unconfigured notice stays visible.

## Agent `/agent`

Purpose. Start and inspect agent work.

What is good. One prompt, three starters, a capability list with an approval-required publishing row, and an empty run history. The disclaimer is visible.

What is weak. Providers, Backend, and Diagnostics compete with the page title. The capability column is a second header. `agent-empty-dark-1440x900.png` shows a purple mark over the theme control that the header markup does not explain. Confirm before changing code.

Preserve. Backend select, diagnostics drawer, starters, and the approval gate on publishing. Do not auto-run a starter.

Acceptance. The prompt and the current run are the first screen. Diagnostics stay one action away. No overlapping control in the header.

## Providers `/agent/providers`

Purpose. Add a model endpoint without showing stored secrets back to the client.

What is good. The subtitle says keys stay on the server. The form is one column. The save button is obvious.

What is weak. Name, type, URL, key, model, organization, project, and transport are one undifferentiated stack. There is no list of existing providers in the empty capture, so a returning user is not shown here.

Preserve. Fields and the rule that the API does not return raw keys.

Acceptance. Required fields are grouped and labeled. A saved provider renders as a card with status, not as a second copy of the secret.

## Schedule `/schedule`

Purpose. Show the queue, the calendar, and publication state.

What is good. Queue, Calendar, and Publications are tabs. The terms notice is specific, including the read-cap line `0 / 10000 X reads this month`. The empty line tells the user to discover or create a draft.

What is weak. Below that line the 1440×900 frame is empty. The page does not show a week, a timezone, or the next slot when the queue is empty.

Preserve. The terms notice, the read counter, and the three tabs. Do not publish from a visual change.

Acceptance. Empty queue still shows the next slot and the timezone. A scheduled item shows platform, time, and status.

## Insights `/insights`

Purpose. Read performance, learning, and AI cost.

What is good. The empty state says there is no performance data and offers Create. It does not draw a zero chart.

What is weak. Performance, Learning, and AI Usage sit above a large blank. Learning and cost were not opened in this pass.

Preserve. The empty state. Never render a number the API did not return.

Acceptance. With data, the page leads with one comparison and one recommended action. Without data, it stays the sentence that is there now.

## Settings `/settings`

Purpose. Connect accounts and edit pillars and brand.

What is good. Connected Accounts, AI Provider, Content Pillars, and Brand Profile are tabs. Each network card has a status and a Connect action. YouTube shows Missing, Absent, Not discovered, and Not ready without printing a secret.

What is weak. Helper text is dense and names env vars. That is accurate for this operator product. It is a poor first read. The capture button covers the YouTube card's lower edge at 1440 and more of it at 390.

Preserve. Connect actions, the masked credential display, and the env-var guidance. Do not remove the operational detail. Move it under a disclosure if the summary gets a shorter first line.

Acceptance. Each card shows name, one-line purpose, and status before the setup paragraph. The full paragraph remains available.
