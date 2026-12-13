# 0012. Spanish first, English as an option, with a small typed i18n

- Status: accepted
- Date: 2026-12-13

## Context

The app is for Spanish-speaking customers first and must also work in English. It has around 80 strings, no plurals
beyond a count in parentheses and two languages.

## Decision

- `src/i18n/es.ts` is the source: its keys define the `MessageKey` type, and `en.ts` must be a
  `Record<MessageKey, string>`, so a missing translation fails the type check (and a Jest test compares both sets).
- `useT()` gives `t(key, params)` and re-renders on change through `useSyncExternalStore`, the same pattern as the
  session. The choice is saved on the device; the default is Spanish, whatever the phone's language.
- Dates and money follow the chosen language (`es-MX` / `en-US`). The API receives `Accept-Language` and answers its
  validation messages in the same language; the app still decides what to show from the stable `code`.

## Consequences

- No dependency and full type safety on keys and placeholders' presence.
- Adding a third language means one more dictionary file and one more option in the toggle.

## Alternatives considered

- i18next with react-i18next: more features (plurals, namespaces, lazy loading) than this app needs.
- Following the device language: the product decision is Spanish by default, with English as a choice.
