# API reference (v1)

Base URL: `http://127.0.0.1:8000/api/v1`. Every request sends `X-Tenant: <slug>` and `Accept: application/json`;
authenticated requests also send `Authorization: Bearer <token>`.

## Errors

Every error has the same shape. `code` is stable and meant for clients; `message` is for humans.

```json
{ "message": "The staff member already has a booking at that time.", "code": "slot_unavailable" }
```

| Status | `code` | When |
|---|---|---|
| 400 | `tenant_required` | No `X-Tenant` header |
| 401 | `unauthenticated` | Missing or invalid token |
| 403 | `tenant_mismatch` | Token of another tenant |
| 403 | `forbidden` | The role or owner is not allowed |
| 404 | `tenant_not_found`, `not_found` | Unknown tenant; record missing **or belonging to another tenant** |
| 409 | `slot_unavailable` | The staff member is busy in that window |
| 409 | `booking_not_changeable` | Booking cancelled or already started |
| 422 | `validation_failed` | Field errors in `errors` |
| 429 | `rate_limited` | More than 5 login or register attempts per minute |

## Auth

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/login` | `email`, `password`, `device_name?` | Returns `{ token, user }` |
| POST | `/auth/register` | `name`, `email`, `password`, `device_name?` | Always creates a **customer**; a `role` field is ignored |
| GET | `/auth/me` | — | |
| POST | `/auth/logout` | — | Revokes the current token |

## Services and staff

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/services` | all | Customers only see active services |
| POST, PUT | `/services`, `/services/{id}` | owner | `name`, `description?`, `duration_minutes` (5-480), `price_cents`, `active?` |
| GET | `/staff-members` | all | Customers only see active staff |
| POST, PUT | `/staff-members`, `/staff-members/{id}` | owner | `name`, `active?` |

## Bookings

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/bookings` | all | Customers get their own. Filters: `status`, `staff_member_id`, `from`, `to`, `per_page` (max 100) |
| POST | `/bookings` | all | `service_id`, `staff_member_id`, `starts_at` (future), `notes?`; `customer_id` only for owner and staff. `ends_at` and price come from the service |
| GET | `/bookings/{id}` | owner, staff, its customer | |
| PATCH | `/bookings/{id}` | owner, staff, its customer | `starts_at?`, `staff_member_id?`, `notes?`. Moving checks overlaps, ignoring the booking itself |
| POST | `/bookings/{id}/confirm` | owner, staff | Only pending bookings |
| POST | `/bookings/{id}/cancel` | owner, staff, its customer | Never deletes. Inside the tenant's `cancellation_cutoff_hours` it is flagged `cancelled_late` |

Booking:

```json
{
  "id": 12, "status": "pending", "starts_at": "2026-12-11T10:00:00+00:00", "ends_at": "2026-12-11T10:30:00+00:00",
  "price_cents": 2500, "notes": null, "cancelled_at": null, "cancelled_late": false,
  "service": { "id": 1, "name": "Classic haircut", "duration_minutes": 30, "price_cents": 2500, "active": true },
  "staff_member": { "id": 2, "name": "Sam Torres", "active": true },
  "customer": { "id": 3, "name": "Casey Morgan", "email": "customer@example.com", "role": "customer" }
}
```

Two bookings overlap when they share a staff member, neither is cancelled and `[starts_at, ends_at)` intersect:
10:00-10:30 and 10:30-11:00 do **not** overlap.

## Audit log

| Method | Path | Who |
|---|---|---|
| GET | `/audit-logs` | owner |

Entries: `booking.created`, `booking.rescheduled` (with before and after), `booking.confirmed`, `booking.cancelled`
(with `late`), `service.*`, `staff.*`.
