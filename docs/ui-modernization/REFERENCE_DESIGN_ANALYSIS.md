# Reference design analysis

Read from the VoltAgent `awesome-design-md` collection on 2026-11-29. Local copies used for this pass:

`/tmp/cf-design-md/{linear.app,notion,stripe,posthog,vercel,pinterest,theverge,raycast,intercom,superhuman}.DESIGN.md`

These files describe marketing sites. They are evidence for atmosphere, type, and surface rules. They are not layouts to paste into ContentForge, and they are not licenses to reuse brand marks, proprietary type, or distinctive assets.

## What each system actually argues

| System | Canvas and accent, from the file | Useful idea for ContentForge | Reject |
|---|---|---|---|
| Linear | Near-black `#010102`, indigo accent `#5e6ad2`, four-step surface ladder, hairline borders | Quiet dark chrome, one accent, surface steps instead of heavy shadows | The indigo brand and the marketing darkness as a new palette |
| Notion | Purple pill `#5645d4`, illustration-heavy marketing | A writing surface that stays visually first | Purple brand, sticky-note illustrations |
| Stripe | White canvas, indigo `#533afd`, gradient mesh behind product UI | Grouped settings forms, calm explanatory copy under a control | Gradient meshes, sherbet decoration |
| PostHog | Cream `#eeefe9`, amber `#f7a501`, sketchbook illustration | Honest empty analytics, no fake charts | Cream canvas, hedgehog art, amber as the product accent |
| Vercel | White and `#fafafa`, ink `#171717`, a deliberate gray scale | Restrained borders and disabled states with their own gray step | Geist as a new dependency, black-as-brand |
| Pinterest | Red `#e60023` only on the primary action, chrome stays out of the image | Keep chrome quieter than the content | Masonry discovery, Pin Sans, red brand |
| The Verge | Dark `#131313`, display type that is never used for UI | Research items can have an editorial title | Manuka and PolySans, hazard purple, shouty headlines in the app chrome |
| Raycast | Near-black `#07080a`, hairline `#242728`, command-palette cards | Keyboard capture already exists (quick capture). A command palette is a later interaction, not a skin | Inter stylistic sets, palette-shaped marketing cards |
| Intercom | Cream `#f5f1ec`, ink `#111111`, white cards | Short assistance sentences near the task | Cream marketing ground, proprietary Saans |
| Superhuman | Indigo navy `#1b1938` with a portrait hero, or warm off-white `#fafaf8` | Fewer controls around the act of writing | Super Sans, twilight portraits, navy as the app canvas |

## Comparison against the running app

The 1440×900 dark frames already sit closer to Linear and Vercel than to PostHog, Pinterest, or Intercom.

- One blue accent on near-black and near-white. The accent is the existing `--primary` (`217 91% 48%` in `client/src/index.css`), not Linear indigo and not Notion purple.
- Surfaces are flat, borders are hairlines, empty states are dashed boxes. That is already a surface ladder, just a coarse one.
- Type is the existing Open Sans, Georgia, and Menlo stack. Several reference files name proprietary faces and then tell you to substitute. Substituting is the right move. Adding a font is not.
- The mismatch is hierarchy, not brand. Create spends the first screen on mode tabs and setup fields. Sources spends it on provider status. Insights and Schedule leave a dead region under one empty card. Settings is a sound form and does not need a new visual system.

## Recommendation

Keep the current color tokens. They are already contrast-tuned, including the comments in `client/src/index.css` about WCAG and the focus ring. A new palette would spend the contrast budget to look like someone else's marketing site.

Use the references as layout rules:

1. Shell stays a thin sidebar plus a thin header. Linear's discipline, on the tokens we already ship.
2. Create becomes a writing surface. Notion and Superhuman's focus, without their brands. Setup controls move behind the draft.
3. Sources stays a structured research form, with editorial titles only on result cards. The Verge for the result, not for the chrome. Pinterest masonry does not fit evidence and credibility.
4. Insights stays empty until there are real numbers. PostHog's honesty, not PostHog's cream canvas.
5. Settings and Providers stay single-column forms with grouped help. Stripe's form polish, not Stripe's mesh.
6. No command palette in the first implementation. Raycast is a pattern to copy later, and only if the existing keyboard shortcuts are not enough.

## Challenge still open

This recommendation was written from the files and the screenshots in this session. An independent reviewer has been asked to challenge it. Do not treat this page as a signed design decision until that review is recorded in `DECISIONS.md`.
