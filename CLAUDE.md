# CLAUDE.md

Bookings system for small businesses ("Turnia"), multi-tenant. Three parts in one repository, one API contract:

| Folder | What | Stack |
|---|---|---|
| `api/` | REST API `/api/v1` for every business (tenant) | Laravel 12, PHP 8.3, Sanctum, SQLite locally / MySQL |
| `web/` | "Turnia Negocios", the panel for owners and staff | React 19, Vite, TypeScript, TanStack Query, Tailwind 4 |
| `mobile/` | "Turnia", the app for customers | Expo SDK 58, Expo Router, TypeScript, Redux Toolkit, TanStack Query |

All data is fictional (`example.com`, invented businesses).

## Commands

| Task | `api/` | `web/` | `mobile/` |
|---|---|---|---|
| Install | `composer install`, `cp .env.example .env`, `php artisan key:generate`, `php artisan migrate --seed` (SQLite file first, see [development](docs/development.md)) | `npm install` | `npm install` |
| Run | `php artisan serve` (port 8000) | `npm run dev` (port 5173) | `npx expo start --android` |
| Lint (touched files) | `vendor/bin/pint --test <files>` | `npx oxlint <files>` | `npx eslint <files>` |
| Types / static analysis | `composer analyse` | `npx tsc -b` | `npx tsc --noEmit` |
| Everything (before a push) | `composer check` | `npm run check` | `npm run check` |

There is no hosted CI: the three checks run locally and must be green before a push
([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

## Architecture rules

- The tenant comes from the `X-Tenant` header and every tenant-owned model is isolated by the `BelongsToTenant` global
  scope ([ADR 0001](docs/decisions/0001-tenant-from-header-and-global-scope.md)). Never `DB::table()` on tenant tables.
- `ResolveTenant` and `EnsureUserBelongsToTenant` run before route model binding
  ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)); `TenantIsolationTest` guards it.
- Business rules live in `api/app/Actions` and run in a transaction; controllers validate (Form Requests), authorize
  (policies) and shape output (Resources). `role`, `tenant_id`, `status` and `price_cents` are never mass-assignable.
- One error shape for every client: `{ message, code, errors? }`. A new error gets a new stable `code`, documented in
  [docs/api.md](docs/api.md); clients translate the `code`, never the message.
- Roles: owner and staff use the panel; customers use the app. Each client rejects the other's roles at sign-in.
- Both clients are Spanish first with English as an option, light and dark, and share the Turnia identity
  ([ADR 0007](docs/decisions/0007-panel-shares-the-app-identity.md)). Colors are tokens or palette keys, never raw values.
- Rules for each folder load when touching it: [`.claude/rules/`](.claude/rules/) (`backend.md`, `frontend.md`,
  `mobile.md`).

## Docs to keep in step

| Change | Update |
|---|---|
| Endpoint or error code | `docs/api.md`, and `docs/flows.md` or `docs/app/flows.md` if a flow changes |
| Migration | `docs/database.md` |
| Structure of the API or panel / of the app | `docs/architecture.md` / `docs/app/architecture.md` |
| A decision with alternatives | A new ADR in `docs/decisions/` |
| A screen's look | Its sketch in `docs/design/` first, then the screenshots in `docs/screenshots/` |

## Working rules

- Plan first for anything that crosses folders (`/plan-senior`); follow the closest existing module.
- While working, lint and type-check touched files; the full checks run once before a push.
- No `.env`, keys or real personal data in the repository.
- Conventional commit messages, short and focused; no AI attribution trailers.
- Reviewers in `.claude/agents/` are read-only. The guard hook (`.claude/hooks/guard.py`) blocks force-pushes,
  staging secrets and reading `.env`.
