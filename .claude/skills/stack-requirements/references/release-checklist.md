# Release checklist

Mark each item ✅ with evidence, ➖ not applicable (why) or ❌. A ❌ on a 🔴 item stops the release.

## Once, when development closes

- [ ] Full test suites of the touched modules (run once, at the end)
- [ ] Panel build and, if native code changed, an app build

## Code

- [ ] 🔴 Static analysis and lint clean
- [ ] 🔴 No secrets or `.env` in the diff
- [ ] No dev-only dependency used at runtime

## Database

- [ ] 🔴 Every schema or configuration change is a migration; released migrations are never edited
- [ ] 🔴 Data migrations are idempotent and tolerate missing rows
- [ ] Dated backup before migrations that write or delete data
- [ ] Destructive steps have a written rollback

## Contract and tenancy

- [ ] 🔴 No field, route or error code removed or renamed that a released client uses
- [ ] 🔴 Every new route has auth + tenant + authorization
- [ ] New lists paginated, no query per row

## After release

- [ ] Health check and one real request per changed endpoint
- [ ] Error logs checked for the first minutes
