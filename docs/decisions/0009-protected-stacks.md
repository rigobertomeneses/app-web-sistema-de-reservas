# 0009. Protected stacks instead of per-screen redirects

- Status: accepted
- Date: 2026-12-13

## Context

Most screens need a signed-in customer. Checking the session in each screen repeats code, and a forgotten check
leaves a screen reachable by a deep link.

## Decision

The root layout declares two groups with `Stack.Protected`: the signed-in screens (tabs, booking, booking detail) and
the signed-out ones (login, register). The guard is the session token. When the token disappears, the router drops
the user back to the login.

## Consequences

- One place decides access. A new screen is protected by placing it in the right group.
- The API still enforces everything: the guard is UX, not security.

## Alternatives considered

- `<Redirect>` at the top of each screen: works, but repeats the check and is easy to forget.
