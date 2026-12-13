# 0006. Redux Toolkit for app state, persisted to AsyncStorage

- Status: accepted
- Date: 2026-12-13

## Context

The session and the preferences are read in many places: the navigator (which stack to show), the HTTP interceptors
(tenant and language), the tab menu (permissions) and most screens. They must survive a restart, and the language and
the last business should survive signing out. Server data already has a home in TanStack Query.

## Decision

- **Redux Toolkit** holds two slices: `auth` (`status`, tenant, user, business) and `preferences` (locale, last
  business). Typed hooks in `store/hooks.ts`; side effects in thunks (`bootstrap`, `startSession`, `endSession`).
- A **listener middleware** writes `{preferences, auth: {tenant, user, business}}` to **AsyncStorage**
  (`turnia/state/v1`) after the actions that change them. A second listener keeps the calendar's locale in step.
- The **token stays out of Redux and AsyncStorage** ([ADR 0001](0001-token-in-secure-store.md)).
- Server data is not copied into Redux: it stays in TanStack Query, which is cleared on sign-out.

## Consequences

- One place answers "who is signed in and in which language", outside React too (`store.getState()` in the
  interceptors), which avoids passing callbacks around.
- Persistence is explicit and versioned by key; a change of shape means a new key, not a migration library.
- Signing out keeps the preferences on purpose: the next sign-in form comes prefilled with the last business.

## Alternatives considered

- **React Context only:** fine for permissions (derived, read-only), but persistence and access from the HTTP layer
  would need extra plumbing.
- **Zustand:** smaller, but Redux Toolkit is the requested stack and its devtools and listener middleware fit well.
- **redux-persist:** another dependency for two small slices; a listener is twenty lines and easy to test.
