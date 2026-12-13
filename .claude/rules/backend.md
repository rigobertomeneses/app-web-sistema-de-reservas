---
paths:
  - "api/**/*.php"
---

# API rules (loaded only when touching `api/`)

- Follow the closest existing module: same controller, request, resource and service shape.
- Every new route: `auth:sanctum`, tenant middleware and a policy or permission.
- Tenant-owned models use the tenant scope trait; never `find($id)` without it.
- Released migrations are never edited: add a new one. Data migrations are idempotent.
- After editing (from `api/`): `vendor/bin/pint --test <files>` and `composer analyse`.
