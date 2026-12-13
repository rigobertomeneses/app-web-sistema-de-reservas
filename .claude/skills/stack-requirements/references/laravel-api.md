# Laravel API

| ID | Requirement |
|---|---|
| API-01 | API only, versioned routes (`/api/v1`). No closures in routes (they break route caching) |
| API-02 | Every protected route: `auth:sanctum` + tenant middleware + authorization (policy or permission) |
| API-03 | Input through Form Requests; output through API Resources. Never return a model directly |
| API-04 | Business rules in services or actions, not in controllers. Multi-step writes inside a transaction |
| API-05 | Consistent error shape: `{ message, code, errors? }`. Internal exception messages never reach the client |
| API-06 | Lists are paginated and eager-load relations (no query per row) |
| API-07 | Contracts are additive: never remove or rename a field or route that a released client uses |
| API-08 | `env()` only inside `config/`; configuration cached in production |
| API-09 | Feature tests cover tenant isolation, authorization per role and each business rule, written with the code |
| API-10 | Pint (style) and Larastan (static analysis) clean on touched files; full run in CI |
