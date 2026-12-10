# 0001. Tenant from a header, isolation by a global scope

- Status: accepted
- Date: 2026-12-10

## Context

Several businesses share one database and one deployment. A query that forgets to filter by tenant leaks another
business's data, and in a growing codebase someone always forgets.

## Decision

- The client sends `X-Tenant: <slug>` on every request. `ResolveTenant` turns it into the current tenant; there is no
  default, a missing header is `400 tenant_required` and an unknown one `404 tenant_not_found`.
- Tenant-owned models use the `BelongsToTenant` trait: a global scope adds `where tenant_id = ?` to every query and
  `tenant_id` is filled on create.
- A token belongs to one tenant: `EnsureUserBelongsToTenant` answers `403 tenant_mismatch` otherwise.
- Users are unique per tenant (`unique(tenant_id, email)`): the same person can be a customer of two businesses.
- `exists` validation rules are scoped to the tenant, so a foreign id is a 422, not a silent cross-tenant reference.

## Consequences

Isolation is the default instead of a discipline. The scope is **not** applied when no tenant is resolved (console
commands, seeders): those contexts must set `tenant_id` explicitly. Raw `DB::table()` queries bypass the scope and
are avoided.

## Alternatives considered

- Subdomain per tenant: nicer URLs, but mobile apps and local development get harder; the header works everywhere.
- Database per tenant: strongest isolation, but migrations and reporting multiply; not justified at this size.
