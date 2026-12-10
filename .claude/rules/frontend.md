---
paths:
  - "web/src/**/*.{ts,tsx}"
  - "src/**/*.{ts,tsx}"
---

# Panel rules (loaded only when touching panel files)

- Requests go through the shared HTTP client; server state through the query cache.
- Create and edit screens live on their own routes, not in modals.
- Every screen handles loading, empty and error states.
- Text goes through translations; dates and money through the locale helpers.
- After editing: `npx eslint <files>` and `npx tsc --noEmit`.
