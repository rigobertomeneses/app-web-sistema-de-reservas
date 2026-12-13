# Multi-tenancy

Every system on this stack is multi-tenant from day one, even with a single customer: adding it later touches every
table, query and screen. A **tenant** is each company or brand using the system with its own data, users and
settings, sharing code, database and backend.

| ID | Requirement | How to check |
|---|---|---|
| TEN-01 | The tenant travels in a header (`X-Tenant: <slug>`), resolved by middleware at the start of the request. Never taken from the body or a URL parameter the client controls. Missing or unknown tenant → 400/404, never a silent default | Request without the header |
| TEN-02 | A token belongs to one tenant. Middleware compares the authenticated user's tenant with the header → 403 on mismatch | Token of tenant A with header of tenant B |
| TEN-03 | Tenant-owned models use a trait that adds a global scope on `tenant_id` and fills it on create. `tenant_id` is indexed. No `find($id)` or `withoutGlobalScopes()` on tenant models without an explicit filter | Request another tenant's record by id → 404, not the data |
| TEN-04 | Differences between tenants are **configuration** (modules, currency, timezone, texts, colors), never `if ($tenant->slug === 'x')` | Search for comparisons against slugs |
| TEN-05 | Menu and permissions are built by the backend from tables; the panel has no hard-coded fallback menu | Remove a permission, the item disappears |
| TEN-06 | Roles are looked up inside the same tenant (or global roles with null `tenant_id`) | Migration assigns to the right role in every tenant |
| TEN-07 | Creating a tenant is reproducible: a seeder or idempotent command with its full definition | Run it twice, same result |
