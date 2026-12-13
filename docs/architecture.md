# Architecture

## Pieces

```
web/ (React 19 + Vite, the business)   ──HTTP, Bearer token + X-Tenant──▶  api/ (Laravel 12)  ──▶  SQLite / MySQL
                                                                            ▲          │
mobile/ (Expo, the customers)  ─────────────────────────────────────────────┘          └──▶  Expo push service
```

One API serves every business (tenant). The panel and the customer app are clients of the same `/api/v1` contract
([reference](api.md)). This page covers the API and the panel; the app's structure is in
[app/architecture.md](app/architecture.md).

## How a request is isolated

1. `ResolveTenant` reads `X-Tenant`, loads the tenant and stores it in `CurrentTenant` (a scoped singleton, so it is
   reset per request and per queued job). Missing header: 400 `tenant_required`; unknown: 404 `tenant_not_found`.
2. `auth:sanctum` authenticates the token; `EnsureUserBelongsToTenant` rejects a token used with another business's
   header (403 `tenant_mismatch`).
3. Route model binding runs **after** both (ADR [0002](decisions/0002-route-binding-after-tenant.md)), so `{booking}`
   is looked up through the tenant scope: another business's id is a 404, never a 403 that confirms it exists.
4. Every tenant model uses `BelongsToTenant`: a global scope filters reads and `creating` fills `tenant_id`
   (ADR [0001](decisions/0001-tenant-from-header-and-global-scope.md)).

**What it guarantees:** Eloquent queries on tenant models only see the current tenant; tokens only work for their own
tenant. **What it does not:** raw `DB::table()` queries skip the scope, and code running without a resolved tenant
(console commands, seeders, queued jobs) sees every tenant. Both are deliberate and kept out of request code; the
only queued job, the push of a notice, reads nothing but the notified user's own push tokens.

## Business rules

| Rule | Where | Enforced by |
|---|---|---|
| A staff member cannot have two overlapping bookings | `App\Actions\ScheduleBooking` | Transaction + `lockForUpdate` on the staff member row, then an overlap query on `pending`/`confirmed` bookings. Touching edges (10:00–10:30 and 10:30–11:00) do not overlap |
| Price is copied from the service when booking | `ScheduleBooking` | Later price changes do not alter existing bookings |
| Cancelling inside the tenant's cutoff marks the booking `cancelled_late` | `App\Actions\ChangeBookingStatus` | `tenants.cancellation_cutoff_hours` |
| Cancelled or started bookings cannot change | `Booking::isChangeable()` | 409 `booking_not_changeable` |
| Who can do what | `app/Policies` | owner: everything; staff: bookings of the business; customer: own bookings only |
| Every change leaves a trace | `AuditLog::record()` | Bookings: inside the same transaction as the change. Services and staff: right after saving, without a transaction (a failed audit write would leave the change unrecorded) |

Cancellation is a status change, never a delete: the history stays.

## Panel

- `src/api/client.ts` is the only place that talks HTTP: it adds the token and `X-Tenant`, turns errors into
  `ApiError` (`status`, `code`, field errors) and ends the session on 401 or `tenant_mismatch`.
- Server state lives in TanStack Query (`src/api/queries.ts`); a 4xx is not retried.
- Create and edit are pages with their own route, not modals. List filters live in the URL.
- User-facing errors come from the API's stable `code` (`src/lib/errors.ts`), with the API message as fallback.
- Copy is Spanish by default with English as an option (`src/i18n/`, typed: a missing English key fails the type
  check). Dates and money use the business's timezone and the chosen language (`src/lib/format.ts`).
- Identity "Turnia Negocios" is the customer app's (petrol green, sand, apricot, Plus Jakarta Sans, the calendar mark;
  [ADR 0007](decisions/0007-panel-shares-the-app-identity.md)) and lives as color tokens in `src/index.css`, from the
  sketches in [design/](design/). Light and dark share the token names: the `.dark` class on
  `<html>` gives them new values, so components use `bg-surface`, `text-ink` or `text-link` and never a raw color.
  `src/lib/theme.ts` keeps System, Light or Dark in `localStorage`, and a small script in `index.html` applies it
  before React loads so a dark choice never flashes light. In dark, the mint primary carries dark text (9.1:1), as in the
  app; text tokens (`link`, `danger`) are lightened to read on the dark surfaces.

## Not included (on purpose)

Payments, multi-currency and a public booking page. The project shows the core a SaaS needs to
get right first: isolation, roles, consistent data and a clear contract.
