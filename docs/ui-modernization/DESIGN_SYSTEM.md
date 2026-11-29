# ContentForge design system

Status. Proposed from the baseline and the reference reading. Not implemented. An independent review has not signed it.

The product already has a token system in `client/src/index.css`. This document tells agents how to use it. It does not introduce a second palette.

## Color

Keep the current CSS variables.

- Accent. `--primary` / `--primary-foreground`. Blue `217 91% 48%` in light. One accent for the main action on a screen.
- Ground. `--background` and `--foreground`.
- Raised surface. `--card` and `--popover`.
- Line. `--border` and `--input`.
- Quiet text. `--muted-foreground`.
- Status. `--success`, `--warning`, `--info`, `--destructive`. Do not recolor these to match a reference brand. The file already records contrast work.
- Charts. The existing chart ramp. Do not add a second series palette.

Do not add Linear indigo, Notion purple, PostHog amber, Pinterest red, Stripe mesh, or Verge hazard purple.

## Type

Keep the loaded faces. Open Sans for UI, Georgia for long reading, Menlo for technical values. Do not add Geist, Inter, Saans, Pin Sans, Manuka, PolySans, or Super Sans.

- Page title. The `PageHeader` `h1`, `text-lg font-semibold`.
- Section. A heading under the page title, smaller than the `h1`.
- Body. Default text.
- Support. `text-xs text-muted-foreground` for descriptions. Do not go below the current size for body copy.
- Labels. The existing form label size.
- Numbers. Tabular figures where a column of metrics appears. No metrics until the API returns them.
- Mono. Provider ids, model names, and timestamps that are identifiers.

## Geometry

- Spacing. Tailwind's scale. Page padding stays `p-4` and `md:p-6`.
- Width. Reading and forms stay near `max-w-3xl` to `max-w-5xl`. Do not stretch a settings form to the full content width.
- Radius. `--radius: 0.5rem`. Do not mix pill buttons into the product chrome. The auth card and the capture button are the exceptions already shipped.
- Elevation. Borders first. Shadow only on the capture button and on overlays.
- Dividers. `border-b` on the header and on `PageHeader`.

## Components

Use the shared Radix components in `client/src/components/ui` and `PageHeader`. Do not add a component library.

- One primary button per screen region.
- Inputs, selects, and search keep their current heights.
- Cards for a repeated object (a source, a provider, a scheduled post). Dashed boxes only for empty states.
- Tables when the user compares rows. Do not turn the queue into cards if a table already exists.
- Badges for status words that already exist: available, approval required, missing, not ready.
- Tabs for views that share a route (Create modes, Sources views, Schedule, Insights, Settings). A tab list that wraps onto two lines becomes a menu.
- Dialogs and sheets stay Radix. Diagnostics stays a sheet.
- Toasts and the announcer stay paired, as quick capture already does.
- Skeletons stay the route fallback `data-testid="route-loading"`.

## Interaction

- Hover and active stay on the existing button variants.
- Focus uses `--ring`. Do not remove the ring to flatten a control.
- Disabled stays the token, not a lower opacity that fails contrast.
- Loading is the existing spinner or skeleton. Do not add a second loader.
- Keyboard. Skip link, sidebar trigger, theme toggle, and the quick-capture chord stay.
- Reduced motion. Do not add new motion. Existing overlay motion stays behind the project's reduced-motion handling.

## Theme

Light, dark, and the current persistence key `theme`. System preference is not a third mode until the provider grows one. Both themes must keep the same hierarchy. Contrast work in `index.css` stays.

## Shell rules

- Sidebar lists the seven destinations. Providers stays under Agent until a nav change is tested against `isRouteActive`.
- Header stays short.
- Page title stays in `PageHeader`.
- The fixed capture button covers whatever sits at the bottom of the viewport. End-of-page padding does not fix that. It is not the first edit.
