# 0003. SQLite for development and tests, MySQL in production

- Status: accepted
- Date: 2026-12-10

## Context

The project must run with only PHP and Composer installed, with no database server and no containers.

## Decision

Local development and tests use SQLite (tests in memory). The schema avoids engine-specific features, so the same
migrations run on MySQL 8 or MariaDB in production. The overlap check locks the staff member row with
`lockForUpdate()`: on MySQL that serializes concurrent bookings for the same person; on SQLite the whole database is
locked during a write, which gives the same guarantee.

## Consequences

Zero setup to try the project. The concurrency guarantee is only exercised for real on MySQL; a load test against
MySQL is listed as future work.
