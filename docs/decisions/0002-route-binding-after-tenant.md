# 0002. Route model binding runs after the tenant is resolved

- Status: accepted
- Date: 2026-12-10

## Context

Laravel resolves `{booking}` in the URL with the `SubstituteBindings` middleware, which belongs to the `api` group and
runs **before** route middleware. With the default order the booking was loaded before `ResolveTenant` set the
tenant, so the global scope did not apply.

Measured on 2026-12-10 against the local API: with the default order, a staff member of tenant `lumen` called
`GET /api/v1/bookings/1` and received a booking of tenant `northwind` (the policy allows staff to see bookings of their
own tenant, and the model had been loaded unscoped). After the fix the same call returns `404 not_found`.

## Decision

`bootstrap/app.php` moves `ResolveTenant` and `EnsureUserBelongsToTenant` ahead of `SubstituteBindings` in the
middleware priority list.

## Consequences

Every `{model}` in a tenant route is resolved through the tenant scope. `TenantIsolationTest` reads and cancels a
foreign booking by id and must get 404; that test is the guard for this decision.
