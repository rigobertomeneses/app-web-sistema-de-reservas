# Architecture

```
src/app/                  Expo Router screens (file = route)
├── _layout.tsx           providers, session hydration, protected stacks (signed in / signed out)
├── login.tsx, register.tsx
├── (tabs)/index.tsx      services of the business
├── (tabs)/bookings.tsx   my bookings
├── book/[serviceId].tsx  choose person, day and time, book
└── bookings/[id].tsx     booking detail, cancel
src/
├── api/                  client.ts (the only HTTP code), queries.ts (TanStack Query), types.ts
├── auth/                 session in expo-secure-store + useSession
├── components/           small UI kit (Button, Field, Chip, states) and StatusBadge
└── lib/                  format.ts (dates, money, slots), errors.ts (code → message)
```

## Decisions

The reasoning behind each one is in [decisions/](decisions/).

- **Same contract as the panel.** The client is a copy in idea of the panel's: token, `X-Tenant`, one error shape.
  A customer token only sees that customer's bookings because the API scopes by role, not because the app filters.
- **Protected stacks** (`Stack.Protected`) instead of redirects in every screen: signed-out users cannot reach the
  booking screens, and signing out drops them back to the login with the cache cleared.
- **Time picking with chips** (7 days, half-hour slots) instead of a native date picker: one tap per choice, testable
  without native modules, and the API remains the only judge of availability.

## Not verified

The app has not been run on a device or emulator yet: it is checked with ESLint, TypeScript and Jest. Push
notifications, deep links and offline use are out of scope.
