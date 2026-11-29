# ContentForge UI

Read this before changing the interface. The evidence and the open review live in `docs/ui-modernization/`.

## Direction

A dark and light operational workspace. One blue accent, hairline borders, quiet chrome, and the existing type stack (Open Sans, Georgia, Menlo).

The accent and the semantic colors are the CSS variables in `client/src/index.css`. Do not replace them with a palette copied from Linear, Notion, Stripe, PostHog, Vercel, Pinterest, The Verge, Raycast, Intercom, or Superhuman. Those references informed the layout rules below. Their brand colors, logos, and proprietary fonts are out of bounds.

## Rules

- One primary action in a region.
- The thing the user is judging (a draft, a source, a run, a queue row) is the largest region on the page. On Create, that thing does not exist until Generate Content returns an artifact. Do not mount an empty editor above the setup form.
- Empty states say what is missing. They do not show fake metrics.
- Settings and provider forms stay a single column. Secrets stay masked.
- Tabs that wrap become a menu. Create's mode strip is the known case.
- Keep the skip link, the focus ring, the theme key `theme`, and the quick-capture shortcut.
- The capture button stays fixed and keeps its safe-area offset. The scrollport is shorter than the viewport by the button's reach. Do not replace that with padding at the end of a page.
- No new UI framework and no new font unless a later decision records why the current stack cannot do the job.

## Where to change things

- Tokens: `client/src/index.css`
- Shell: `client/src/App.tsx`, `client/src/components/app-sidebar.tsx`
- Page title: `client/src/components/ui-shared/page-header.tsx`
- Shared controls: `client/src/components/ui/`

Page-level plans are in `docs/ui-modernization/PAGE_REDESIGN_PLAN.md`. Do not restyle a page ahead of that plan's acceptance criteria.
