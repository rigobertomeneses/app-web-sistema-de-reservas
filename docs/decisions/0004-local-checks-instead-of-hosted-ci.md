# 0004. Local checks instead of a hosted pipeline

- Status: accepted
- Date: 2026-12-10

## Decision

Every check runs with one command per app: `composer check` in `api/` (style, static analysis and tests) and
`npm run check` in `web/` (lint, types, tests and build). Nothing is pushed unless both are green.

## Consequences

No status badge. Adding a hosted pipeline later is a matter of calling the same two commands.
