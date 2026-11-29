# Page redesign plan

Each page keeps its route, its query keys, and its actions. The work is hierarchy. Implementation order is shell clearance, then Create, then the rest. Do not start a page until the shell clearance is checked against the baseline frames.

## Today

Implemented. The header "Create content" button is the only filled create action. Quick Actions are Research, Ask Agent, and Capture a link. Empty Attention offers "Research a topic" only. Empty schedule says "Nothing is queued for today" and has no draft button.

Not done. A populated account was not in the baseline, so this change was verified on an empty account plus the existing review-needed artifact journey. Do not add a metric row.

## Create

Current. Ten mode tabs, then a type picker, then a setup form. The draft is below the fold.

Proposed. Leave the mode row. It already fits on one line, and YouTube is a link out of the studio. The draft view mounts only after an artifact exists, so an editor above the setup form would have nothing to edit. Keep Generate Content as the primary action. Evidence and warnings belong on the artifact view, which already exists.

Inspiration. Notion's writing priority and Superhuman's reduction of chrome. The controls stay ContentForge controls.

Mobile. Editor full width. Setup fields in a sheet.

Acceptance. A user can still reach Hooks, Carousel, Images, Articles, Templates, Formatter, Canned Responses, Chat to Post, and YouTube. Saving a draft still hits the current mutation.

## Sources

Current. Provider notice, then search. No result list in the baseline.

Proposed. Keep the notice. When results exist, show them as rows with title, source, and freshness. Do not use a masonry grid.

Inspiration. The Verge for the title of a result. Vercel for the row. Not Pinterest.

Mobile. Filters collapse under the search field.

Acceptance. Unconfigured providers still say so. A result can be saved and opened with the current actions.

## Agent

Current. Prompt, starters, capabilities, empty history. Header actions compete with the title.

Proposed. Prompt and the active run first. Capabilities as a quiet list. Diagnostics remains a sheet. Confirm the purple header mark before moving controls.

Inspiration. Vercel execution status. Not a terminal.

Mobile. Capabilities move under the prompt.

Acceptance. Starters still fill the objective. Publishing still shows approval required. A run is not started by opening the page.

## Schedule

Current. Three tabs, a terms notice, an empty queue, then blank space.

Proposed. Under the empty line, show the timezone and the next empty slot. A queued item shows platform, local time, and status.

Inspiration. Linear list density.

Mobile. Tabs stay. The queue is a list, not a tiny calendar.

Acceptance. The terms sentence and the read counter remain. Nothing publishes because the layout changed.

## Insights

Current. An honest empty state.

Proposed. Leave the empty state. With data, show one comparison and one suggested action. No chart until a series exists.

Inspiration. PostHog's refusal to decorate empty analytics.

Mobile. One column.

Acceptance. Every number on the page is returned by the API. The empty sentence remains the no-data state.

## Settings

Current. Four tabs and connection cards. Helper text is complete and long.

Proposed. Card summary first (name, purpose, status, action). The env-var paragraph sits in a disclosure on the same card.

Inspiration. Stripe form grouping.

Mobile. Cards full width. The capture button does not cover Connect.

Acceptance. Connect and YouTube status values still render. No secret is shown in full.

## Providers

Current. One long form.

Proposed. Group identity (name, type), endpoint (base URL, model, transport), and secret (API key, organization, project). Existing providers, when the API returns them, list above the form as status cards.

Inspiration. Stripe. The key field stays a password field.

Mobile. Same single column.

Acceptance. Save still posts the current body. The response still does not include the raw key.
