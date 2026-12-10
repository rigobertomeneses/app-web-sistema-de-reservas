# Security

| ID | Requirement |
|---|---|
| SEC-01 | No secrets in the repository: `.env` ignored, `.env.example` with the shape only; a pre-commit or hook guard denies staging secrets |
| SEC-02 | Authorization on the server for every action: policy per model, tenant check, ownership check |
| SEC-03 | Mass assignment closed: explicit `$fillable` without sensitive fields (role, tenant, balance) |
| SEC-04 | No raw SQL with interpolation; parameter binding always |
| SEC-05 | Tokens, passwords and personal data never in logs or client consoles |
| SEC-06 | Private files on a private disk, served through signed, expiring URLs |
| SEC-07 | Rate limiting on login and on public endpoints |
| SEC-08 | Spreadsheet exports neutralize values that start with `=`, `+`, `-` or `@` |
| SEC-09 | Dependencies audited in CI (`composer audit`, `npm audit --omit=dev`) |
