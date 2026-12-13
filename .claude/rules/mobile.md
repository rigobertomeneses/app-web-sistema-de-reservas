---
paths:
  - "mobile/**/*.{ts,tsx,json}"
---

# App rules (loaded only when touching `mobile/`)

- Expo SDK 58 with Expo Router: routes live in `mobile/src/app/` (a file is a screen, `_layout.tsx` a navigator);
  everything else stays outside it. Add packages with `npx expo install <package>` so versions match the SDK.
- `android/` and `ios/` are generated and git-ignored: configure `app.json`, never edit them.
- Every request goes through the axios instance in `src/api/client.ts` (token, `X-Tenant`, `Accept-Language`, errors
  as `ApiError` with a stable `code`). Server state in TanStack Query (`src/api/queries.ts`); session and preferences in
  the Redux store (`src/store/`). Server data is never copied into Redux.
- The token lives only in `expo-secure-store` (`src/auth/tokenStorage.ts`): never in Redux, AsyncStorage or logs.
- Screens check permissions with `usePermissions().can()`; a new tab is an entry in `src/navigation/menu.ts` with its
  permission. Only the customer profile signs in to the app.
- Colors: never import a palette into a screen. Use `useColors()` or `makeStyles((c) => ...)` from `src/lib/theme.ts`;
  a new color is a key in both palettes of `src/theme.ts` (a test checks they match).
- Copy in `src/i18n/es.ts` (source) and `en.ts`, read with `useT()`; dates and money through `src/lib/format.ts`,
  in the business's timezone.
- Push goes through `src/lib/push.ts`, which loads `expo-notifications` only outside Expo Go and with
  `extra.eas.projectId`.
- Logo, icon and splash come from `docs/design/app/brand.py`; regenerate them there, not by hand.
- Safe areas, keyboard avoidance, touch targets of at least 44 pt, and loading, empty and error states on every screen.
- After editing (from `mobile/`): `npx eslint <files>` and `npx tsc --noEmit`.
