# Architecture

```
mobile/src/app/             Expo Router screens (file = route)
├── _layout.tsx             native splash hold, fonts, providers, bootstrap, protected stacks, animated splash,
│                           status bar by theme, push setup and push taps
├── login.tsx, register.tsx
├── (tabs)/_layout.tsx      five tabs from navigation/menu.ts and the user's permissions; raised "Book" button in the
│                           middle; unread badge on Notices
├── (tabs)/index.tsx        hero header, next visit card, services of the business
├── (tabs)/bookings.tsx     upcoming and past bookings
├── (tabs)/new.tsx          placeholder route of the center button (it opens a sheet, never this screen)
├── (tabs)/notifications.tsx  inbox grouped by day, mark read / mark all, opens the booking
├── (tabs)/profile.tsx      account, business, notifications and appearance, language, sign out
├── settings.tsx            push switch, notice types × channels, theme (System / Light / Dark)
├── book/[serviceId].tsx    professional, day chips + calendar sheet, time with busy slots struck through
├── booked/[id].tsx         confirmation, add to calendar
└── bookings/[id].tsx       booking detail, cancel with a bottom sheet
mobile/src/
├── store/                  Redux Toolkit: authSlice, preferencesSlice, authThunks (bootstrap, startSession,
│                           endSession), persistence.ts (AsyncStorage), hooks.ts
├── api/                    client.ts (axios instance + interceptors, ApiError), queries.ts (TanStack Query), types.ts
├── auth/                   tokenStorage.ts (expo-secure-store), useSession.ts, PermissionsContext.tsx
├── navigation/             menu.ts: each tab with its title, icon and required permission
├── i18n/                   es.ts (source), en.ts, useT() reading the locale from Redux
├── components/             UI kit (T, Button, Field, Card, Avatar, Segmented, Sheet, states), HeroHeader,
│                           AnimatedSplash, CalendarSheet, StatusBadge, BookingSummary, AuthShell, LanguageToggle,
│                           BookTabButton, ServicePicker
├── lib/                    format.ts (business timezone, money, slots), notices.ts (grouping, icon, tone),
│                           push.ts (expo-notifications, loaded only where it works), theme.ts (useScheme,
│                           useColors, makeStyles), calendarLocale.ts, bookings.ts, errors.ts
└── theme.ts                light and dark palettes with the same keys, Plus Jakarta Sans, spacing and radii
```

## Where each kind of state lives

| State | Where | Why |
|---|---|---|
| Server data (services, staff, bookings, availability, notices, notice preferences) | TanStack Query | Cache, refetch and invalidation per query key |
| Session (status, tenant, user, business) | Redux `auth` | Read by the navigator, the interceptors and every screen |
| Preferences (language, theme, last business, this device's push token) | Redux `preferences` | Survive sign-out; prefill the sign-in form; remove the push token on sign-out |
| Persisted copy of the two above | AsyncStorage `turnia/state/v1` | Restored at startup by `bootstrap()` |
| Bearer token | expo-secure-store (`turnia-token`) | Keychain / Keystore, never AsyncStorage ([ADR 0008](../decisions/0008-token-in-secure-store.md)) |

Providers, outermost first: `SafeAreaProvider` › Redux `Provider` › `PermissionsProvider` › `QueryClientProvider` ›
navigator. The flows that cross these pieces (startup, sign-in, booking, cancel, expired session, center tab, notices, push,
settings) are in
[flows.md](flows.md).

## Permissions and menu

`PermissionsContext` maps the signed-in role to permissions (`services.browse`, `bookings.create`, `bookings.viewOwn`,
`bookings.cancelOwn`, `notices.view`, `profile.view`) and exposes `can()`. The tab layout hides any entry of `navigation/menu.ts` whose
permission is missing, and the booking screen redirects home without `bookings.create`. Only the customer profile signs
in to this app: `startSession` rejects owner and staff with `team_uses_panel` and revokes their token. Adding a profile
is one entry in `permissionsByRole`.

## Design

Sketches first, then code: [`docs/design/app/`](../design/app/) holds the approved sketches, the brand board (logo, adaptive icon,
native and animated splash), the script that generates them and the references they took the pattern from. Identity
"Turnia": petrol green `#0F5C4D`, sand `#F6F3EE`, apricot `#F2A65A`, Plus Jakarta Sans, Feather icons. Final screens are
in [`docs/screenshots/`](../screenshots/app/).

**Light and dark.** `theme.ts` has two palettes with the same keys (a test checks it). Components never import a
color: they call `useColors()` or build their styles with `makeStyles((c) => StyleSheet.create(...))`, which keeps one
StyleSheet per scheme. The scheme comes from `preferences.theme` (System, Light or Dark) resolved against the system
setting; `app.json` has `userInterfaceStyle: "automatic"`. The hero headers keep light status-bar icons in both modes.

## Decisions

The reasoning behind each one is in [decisions/](../decisions/).

- **Same contract as the panel.** Token, `X-Tenant`, one error shape. A customer token only sees that customer's
  bookings because the API scopes by role, not because the app filters.
- **Token in the keychain, everything else in AsyncStorage** ([ADR 0008](../decisions/0008-token-in-secure-store.md),
  [ADR 0013](../decisions/0013-redux-and-async-storage.md)).
- **axios with interceptors** as the only HTTP code ([ADR 0014](../decisions/0014-axios-with-interceptors.md)).
- **Protected stacks** (`Stack.Protected`) instead of redirects in every screen ([ADR 0009](../decisions/0009-protected-stacks.md)).
- **Busy slots from the API, times in the business's timezone**; the 409 stays the guarantee
  ([ADR 0011](../decisions/0011-availability-hint-in-business-timezone.md)).
- **Spanish first** with a small typed i18n ([ADR 0012](../decisions/0012-spanish-first-own-i18n.md)).
- **Notices in the API, push through Expo, themes on the device**: preferences per user in the API, the push token per
  device, the theme per device ([ADR 0015](../decisions/0015-notices-push-and-themes.md)).

## Verified

Run on an Android emulator (API 36) against the local API, screen by screen, in Expo Go: animated splash, sign in,
home, the center button and its service sheet, booking with busy slots and the calendar sheet, confirmation, my
bookings, detail and cancel (which adds its notice to the inbox), the inbox with its badge, mark read, notification
settings saved in the API, light and dark themes, the language switch, sign out, and a cold restart that restores the
session, the language and the theme. Deep links and offline use are out of scope.
