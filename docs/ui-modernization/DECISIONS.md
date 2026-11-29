# UI modernization decisions

## 2026-11-29 — Branch and baseline

Decided. UI work is on `work/ui-modernize`, cut from `a6395de`. Upstream is unset so a plain push cannot target main. The baseline uses the e2e database on port 5433 and a placeholder model key. The operator database and the stash `phase-33.7 wip` were not touched.

## 2026-11-29 — Keep the token set

Decided. Do not import a reference brand palette or a proprietary font. The running app is already a blue-accent operational shell in dark and light. `client/src/index.css` has contrast notes that a reskin would throw away.

[Design direction review](f29847dd-6d27-447e-bdfc-68faaee06cbc) agreed. Light and dark Today use the same blue. The frames do not show a contrast failure a new palette would fix. Borders are what separate the cards.

Tried and ruled out. Assigning Linear, Notion, PostHog, Vercel, Pinterest, The Verge, Stripe, Raycast, Intercom, and Superhuman each to a page. That produces ten skins. The screenshots show one product.

An earlier review attempt, [Design direction review](fdf56082-049c-4d3f-85f7-226d32f44992), stopped on a model usage limit and returned no findings.

## 2026-11-29 — What the review rejected

Decided from that same review.

- The first code change is the Today Manage control. In both 1440 Today frames it sits in the gutter because the heading row uses `justify-between` inside the left column. It now sits beside "Today's Schedule".
- End padding for the capture button is the wrong edit. The button is fixed, so the scrollport in `client/src/App.tsx` is shortened by `5.5rem` plus the home-indicator inset. The button stays in that gap and keeps its safe-area classes. Measured after the change: on 390×844, Recent Activity ends at y=756 and the button starts at y=772. On 1440×900, the YouTube card ends at y=812 and the button starts at y=828. The pixels just above the button belong to the empty gap, not to the page.
- Create does not grow an editor above the setup form. The draft view mounts only after an artifact exists. Generate Content is the primary action. A mode menu would hide labels that already fit on one row, including the YouTube link.
- Settings does not hide the credential paragraph. The card already leads with name, purpose, and Connect. "Get API credentials" is the useful action in the paragraph.
- Agent capabilities stay visible. Publishing's "approval req." lives in that list.

## 2026-11-29 — One create action on Today

Decided and implemented. The header "Create content" button stays the only filled create action. It links to `/create`.

Removed, because each one was an unparameterized link to the same route:

- Empty Attention "Create something".
- Empty schedule "Draft a post".
- Quick Actions "Create" card.

Kept. Research (`/sources`), Ask Agent (`/agent`), and Capture a link (the existing quick-capture event). The sidebar Create item stays. Attention items that need review still link to `/create?artifact=…`.

Empty Attention keeps one outline button, "Research a topic", and only while Attention is empty. It is a different destination from create. Quick Actions also has Research. That repeat is the empty-state prompt, not a second create button.

Empty schedule copy is "Nothing is queued for today." Manage still goes to `/schedule`.

[Today create review](1603a810-a9ca-493a-980f-fb377a743a4b) agreed the header is the only filled create action and asked for a test that fails if the three buttons return. Journey H now asserts those controls are absent. That spec passed after the assertion was added.
