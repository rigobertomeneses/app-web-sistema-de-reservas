# CLAUDE.md

Multi-tenant bookings SaaS: a Laravel 12 API (`api/`) and a React 19 admin panel (`web/`). Fictional businesses book
services with their staff; every query is isolated per tenant. A separate repository holds the customer app.

## Stack and commands

| Task | `api/` | `web/` |
|---|---|---|
| Install | `composer install`, `cp .env.example .env`, `php artisan key:generate`, `touch database/database.sqlite`, `php artisan migrate --seed` | `npm install` |
| Run | `php artisan serve` (port 8000) | `npm run dev` (port 5173) |
| Lint (touched files) | `vendor/bin/pint --test <files>` | `npx oxlint <files>` |
| Static analysis / types | `composer analyse` | `npx tsc -b` |
| Everything (once, before a push) | `composer check` | `npm run check` |

`composer analyse` runs PHPStan with `-d opcache.enable_cli=0`: with the CLI opcache on, this machine served a stale
`phpstan.phar` from another project (version 2.3.0 instead of the installed 2.4.0) and the Larastan config failed.

## Architecture rules

- Tenant from the `X-Tenant` header, isolation by the `BelongsToTenant` global scope
  ([ADR 0001](docs/decisions/0001-tenant-from-header-and-global-scope.md)). Never `DB::table()` on tenant tables.
- `ResolveTenant` and `EnsureUserBelongsToTenant` run before route model binding
  ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)). Do not remove those lines from `bootstrap/app.php`:
  `TenantIsolationTest` fails if you do.
- Business rules live in `app/Actions` and run in a transaction; controllers validate (Form Requests), authorize
  (policies) and shape output (Resources).
- `role`, `tenant_id`, `status`, `price_cents` are never mass-assignable.
- One error shape: `{ message, code, errors? }` ([API reference](docs/api.md)). New error = new stable `code`.
- Panel: every request goes through `web/src/api/client.ts`; server state through TanStack Query; create and edit
  screens on their own routes; loading, empty and error states on every screen.

## Docs to keep in step

- `docs/api.md` (contract), `docs/database.md` (schema, indexes, tenant and booking rules), `docs/flows.md` (request
  pipeline, sign-in, booking, confirm and cancel, audit), `docs/architecture.md`, `docs/decisions/`.
- A new migration updates `docs/database.md`; a new endpoint or error code updates `docs/api.md` and, if it changes a
  flow, `docs/flows.md`.

## Working rules

- Plan first for anything that crosses API and panel (`/plan-senior`); follow the closest existing module.
- During a plan, lint and type-check touched files only; `composer check` and `npm run check` run once at the end.
- Fictional data only (`example.com`). No `.env`, keys or real customer data in the repository.
- Conventional commit messages, short and focused; no AI attribution trailers.
- Reviewers in `.claude/agents/` are read-only. The guard hook in `.claude/hooks/guard.py` blocks force-pushes,
  staging secrets and reading `.env`.
