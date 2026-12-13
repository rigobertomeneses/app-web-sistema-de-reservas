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
| Point to another API | `EXPO_PUBLIC_API_URL=http://<host>:8000/api/v1 npx expo start` |
| Lint and types (touched files) | `npx eslint <files>`, `npx tsc --noEmit` |
| Everything (once, before a push) | `npm run check` (ESLint, TypeScript, Jest) |

## Expo conventions (SDK 58)

- Routes live in `src/app/` (a file is a screen, `_layout.tsx` defines a navigator); everything else stays outside it.
- Add packages with `npx expo install <package>` so versions match the SDK; `npx expo-doctor` diagnoses mismatches.
- Expo APIs change every SDK: read the versioned docs for the installed major before using one.
- `android/` and `ios/` are generated (Continuous Native Generation): never edit them, configure `app.json` instead.

## Rules

- Every request goes through `src/api/client.ts` (token + `X-Tenant`, `ApiError` with a stable `code`). Server state
  through TanStack Query in `src/api/queries.ts`.
- The token lives in `expo-secure-store`, never in AsyncStorage or logs. Signing out clears the query cache.
- Screens handle loading, empty and error states and respect the safe area; touch targets are at least 40 pt.
- Copy is English only (no i18n yet); dates and money go through `src/lib/format.ts`.
- Times are picked in the device's timezone and sent as ISO instants; the API decides availability (409
  `slot_unavailable`). The app does not try to predict free slots.
- No EAS builds or store releases from this repository: it runs in Expo Go or a development build.
- Fictional data only. Conventional commit messages, no AI attribution trailers.
