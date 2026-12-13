---
paths:
  - "web/src/**/*.{ts,tsx}"
  - "src/**/*.{ts,tsx}"
---

# Panel rules (loaded only when touching panel files)

- Requests go through the shared HTTP client; server state through the query cache.
- Create and edit screens live on their own routes, not in modals.
- Every screen handles loading, empty and error states.
- Copy is Spanish by default with English as an option: every string lives in `src/i18n/es.ts` and `en.ts`; dates and
  money go through `src/lib/format.ts`.
- Colors are tokens from `src/index.css` (`bg-surface`, `text-ink`, `text-link`, `bg-primary`...), the customer app's
  Turnia palette: never a raw color or `bg-white`, so dark mode keeps working. The one exception is white text over
  the green hero gradient (`PageHeader hero`, sign-in), which is white in both schemes.
- After editing: `npx oxlint <files>` and `npx tsc -b` (from `web/`).
