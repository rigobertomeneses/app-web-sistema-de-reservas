---
paths:
  - "api/**/*.php"
  - "app/**/*.php"
  - "routes/**/*.php"
  - "database/**/*.php"
---

# Backend rules (loaded only when touching PHP files)

- Follow the closest existing module: same controller, request, resource and service shape.
- Every new route: `auth:sanctum`, tenant middleware and a policy or permission.
- Tenant-owned models use the tenant scope trait; never `find($id)` without it.
- Released migrations are never edited: add a new one. Data migrations are idempotent.
- After editing: `vendor/bin/pint --test <files>` and `vendor/bin/phpstan analyse <files>`.
