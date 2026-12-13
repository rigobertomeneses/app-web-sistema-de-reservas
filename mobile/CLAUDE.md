# CLAUDE.md

Customer app of the multi-tenant bookings SaaS: Expo + Expo Router + TypeScript. Customers of a business sign in, see
its services, book a time with a staff member and manage their bookings. The API and the admin panel live in
[saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter); its `docs/api.md` is the
contract this app follows.

## Commands

| Task | Command |
|---|---|
| Install | `npm install` |
| Run (Android emulator) | `npx expo start --android` (API on the host at `http://10.0.2.2:8000/api/v1`) |
| Development build (native splash and icon) | `npx expo run:android` (generates the ignored `android/`) |
| Point to another API | `EXPO_PUBLIC_API_URL=http://<host>:8000/api/v1 npx expo start` |
| Lint and types (touched files) | `npx eslint <files>`, `npx tsc --noEmit` |
| Flows and architecture | `docs/flows.md`, `docs/architecture.md` |
| Everything (once, before a push) | `npm run check` (ESLint, TypeScript, Jest) |

## Expo conventions (SDK 58)

- Routes live in `src/app/` (a file is a screen, `_layout.tsx` defines a navigator); everything else stays outside it.
- Add packages with `npx expo install <package>` so versions match the SDK; `npx expo-doctor` diagnoses mismatches.
- Expo APIs change every SDK: read the versioned docs for the installed major before using one.
- `android/` and `ios/` are generated (Continuous Native Generation): never edit them, configure `app.json` instead.

## Rules

- Every request goes through the axios instance in `src/api/client.ts`; its interceptors add token, `X-Tenant` and
  `Accept-Language` and turn errors into `ApiError` with a stable `code`. Server state through TanStack Query in
  `src/api/queries.ts`; app state (session, preferences) in the Redux store (`src/store/`). Do not copy server data
  into Redux.
- The token lives only in `expo-secure-store` (`src/auth/tokenStorage.ts`), never in Redux, AsyncStorage or logs.
  AsyncStorage holds the persisted Redux state. Signing out clears the token and the query cache, keeps preferences.
- Screens and tabs check permissions with `usePermissions().can()`; a new tab is an entry in `src/navigation/menu.ts`
  with its permission. Only the customer profile signs in here.
- Logo, icons and splash come from `docs/design/brand.py`; change them there, not by hand. The native splash only shows
  in a development build (`npx expo run:android`), not in Expo Go.
- Screens handle loading, empty and error states and respect the safe area; touch targets are at least 44 pt.
- UI copy is Spanish by default with English as an option: every string lives in `src/i18n/es.ts` (source) and
  `en.ts`; screens use `useT()`. No hard-coded copy in screens. Dates and money go through `src/lib/format.ts`.
- Times are shown and picked in the business's timezone (`session.business.timezone`) and sent as UTC instants. Busy
  slots come from `GET /availability`; the 409 `slot_unavailable` stays the guarantee (ADR 0004).
- Visual identity "Turnia" lives in `src/theme.ts` and `src/components/ui.tsx`; new screens follow `docs/design/`.
- Light and dark: never import a color into a screen. Use `useColors()` or `makeStyles((c) => ...)` from
  `src/lib/theme.ts`; a new color is a key in both palettes of `src/theme.ts` (a test checks they match).
- Notices: the inbox and the per-user preferences come from the API (`/notifications`, `/notification-preferences`).
  Push goes through `src/lib/push.ts`, which loads `expo-notifications` only outside Expo Go and with
  `extra.eas.projectId`; the token is registered with `POST /push-tokens` and removed on sign-out.
- No EAS builds or store releases from this repository: it runs in Expo Go or a development build.
- Fictional data only. Conventional commit messages, no AI attribution trailers.
