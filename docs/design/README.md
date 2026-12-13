# Design

Sketches of the panel, drawn before the code (HTML rendered to PNG at 1440×900).

| Sketches | What | Status |
|---|---|---|
| `panel-1` to `panel-5` (+ `panel.css`) | Sign-in, Today, Bookings, New booking, Audit log: layout and flows | Layout current; colors replaced |
| `panel-6` (+ `panel-dark.css`) | First dark-mode study | Replaced by `panel-9` |
| `panel-7` to `panel-9` (+ `turnia.css`) | The customer app's identity: sign-in, Today light, Today dark | **Current** ([ADR 0007](../decisions/0007-panel-shares-the-app-identity.md)) |

Identity: petrol green `#0F5C4D`, sand `#F6F3EE`, apricot `#F2A65A`, Plus Jakarta Sans, the calendar mark with an
apricot check. The values come from the customer app (`saas-multitenant-mobile/src/theme.ts`) and live in
`web/src/index.css` as tokens for light and dark.
