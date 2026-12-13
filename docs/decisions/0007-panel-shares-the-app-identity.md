# 0007. The panel shares the customer app's identity

- Status: accepted
- Date: 2026-12-13

## Context

The panel started with its own look (ink sidebar, cobalt, coral, Manrope; sketches `panel-1` to `panel-6`). The
customer app, in its own repository, is "Turnia": petrol green, sand and apricot, Plus Jakarta Sans, a calendar mark
with an apricot check. Both are the same product seen by two audiences, and two looks made them read as two products.

## Decision

The panel takes the app's identity ("Turnia Negocios"; sketches `panel-7` to `panel-9`):

- Color tokens in `web/src/index.css` carry the app's light and dark palettes (`saas-multitenant-mobile/src/theme.ts`)
  under semantic names: `primary`, `primary-soft`, `on-primary`, `accent`, `accent-soft`, `accent-text`, `canvas`,
  `surface`, `sunken`, `side`, `hero-*`.
- Plus Jakarta Sans, the same mark (`BrandMark`, `public/favicon.svg`), rounded cards with a soft green shadow.
- "Today" opens with the app's green gradient header and its decorative rings, with the indicators overlapping it,
  like the next-visit card on the app's home. The other pages keep a plain header: they are work screens.
- Dark mode uses the app's dark palette: the mint primary carries dark text, as in the app.

## Consequences

- Layout and flows from `panel-1` to `panel-6` still hold; only colors, type and shapes changed.
- A change to the app's palette should be mirrored in `index.css`, in both schemes.
- Contrast measured on the new tokens: body and muted text 4.5:1 or more on canvas and surface, white on primary 7.9:1,
  dark text on the dark primary 9.1:1.
