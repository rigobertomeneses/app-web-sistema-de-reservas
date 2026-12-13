# 0015. Notices in the app, push ready to switch on, and a light and a dark theme

- Status: accepted
- Date: 2026-12-13

## Context

Customers need to know when the business confirms, moves or cancels a booking, and to be reminded the day before.
The API keeps an inbox per user, sends Expo push messages when it is configured to, and stores which types the
customer wants by channel ([ADR 0006](0006-notices-in-app-and-push.md)). The app also had to follow the phone's dark mode or a choice of its own.

## Decision

- **Inbox first.** The Notices tab reads `GET /notifications` through TanStack Query and polls it every minute while
  the app is open, so the badge is right even without push. Tapping an entry marks it read and opens its booking.
- **Preferences on the account.** The settings screen reads and writes `GET/PUT /notification-preferences`; a switch
  changes on screen at once and goes back if the API refuses (optimistic update with rollback).
- **Push is a device choice.** Turning it on asks for permission only then, gets an Expo push token and registers it
  with `POST /push-tokens`; turning it off or signing out sends `DELETE /push-tokens` before the session is revoked.
  The token in use is kept in the persisted preferences, never the session token.
- **`expo-notifications` is loaded only where push can work**: a development or store build linked to an Expo
  project (`extra.eas.projectId`). Expo Go on Android has no remote push since SDK 53; there the module is not
  imported at all and the screen explains that push arrives in the installed app.
- **Themes.** `src/theme.ts` has a light and a dark palette with the same keys. `useColors()` and `makeStyles()`
  (`src/lib/theme.ts`) pick the active one from the preference (`system`, `light`, `dark`) and the phone's scheme.
  Styles are built once per palette. Brand colors that never change (splash, icon) live apart in `brand`.

## Consequences

- Linking the app to an Expo project and building it is all push needs; no code changes.
- Every screen reads colors through a hook, so a component that imports a fixed color shows up in review.
- Polling costs one small request a minute while the app is in front; push, once on, makes it a fallback.

## Alternatives considered

- **Keeping preferences only on the phone:** the server would still send what the customer turned off, and a second
  phone would not know.
- **Asking for push permission at sign-in:** a prompt without context is often refused for good; asking when the
  customer flips the switch explains itself.
- **A theme library or styled-components:** more dependencies for what a palette object and two hooks do.
