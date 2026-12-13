# API reference (v1)

Base URL: `http://127.0.0.1:8000/api/v1`. Every request sends `X-Tenant: <slug>` and `Accept: application/json`;
authenticated requests also send `Authorization: Bearer <token>`. `Accept-Language: es` or `en` picks the language
of `message` and of validation errors (default `en`; the answer carries `Content-Language`). `code` never changes.

Tokens expire after `SANCTUM_EXPIRATION` minutes (7 days by default); an expired token gets 401 `unauthenticated` and
both clients send the user back to sign-in. `auth/login` and `auth/register` allow 5 attempts per minute. Browsers
may call the API only from `CORS_ALLOWED_ORIGINS` (the panel); the app is native and needs no CORS.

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
| POST | `/auth/login` | `email`, `password`, `device_name?` | Returns `{ token, user, tenant }`; `tenant` has `slug`, `name`, `timezone`, `cancellation_cutoff_hours` |
| POST | `/auth/register` | `name`, `email`, `password`, `device_name?` | Always creates a **customer**; a `role` field is ignored |
| GET | `/auth/me` | — | `{ data: user, tenant }` |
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
| GET | `/bookings` | all | Customers get their own. Filters: `status`, `staff_member_id`, `from` and `to` (`YYYY-MM-DD`, days of the business in its timezone), `search` (customer name, email or `#id`), `per_page` (max 100). Top-level `counts` (`all`, `pending`, `confirmed`, `cancelled`) applies every filter but `status` |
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
  "service": { "id": 1, "name": "Corte clásico", "duration_minutes": 30, "price_cents": 2500, "active": true },
  "staff_member": { "id": 2, "name": "Sam Rivera", "active": true },
  "customer": { "id": 3, "name": "Casey Morgan", "email": "customer@example.com", "role": "customer" }
}
```

Two bookings overlap when they share a staff member, neither is cancelled and `[starts_at, ends_at)` intersect:
10:00-10:30 and 10:30-11:00 do **not** overlap.

## Availability, dashboard and customers

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/availability?date=YYYY-MM-DD` | all | Busy intervals per active staff member for that day **in the business's timezone**; `staff_member_id?` narrows it. Says when, never with whom ([ADR 0005](decisions/0005-availability-is-a-hint.md)) |
| GET | `/dashboard?date=YYYY-MM-DD` | owner, staff | `bookings_today`, `bookings_same_day_last_week`, `pending_to_confirm`, `revenue_week_cents`, `revenue_previous_week_cents` (pending and confirmed, Monday to Sunday), `late_cancellations_month`. `date` defaults to today in the business |
| GET | `/customers` | owner, staff | Customers of the business, `search?` by name or email, 20 per page |

```json
{ "data": { "date": "2026-12-14", "timezone": "America/Bogota", "staff": [
  { "staff_member_id": 1, "name": "Jordan Lee", "busy": [
    { "starts_at": "2026-12-14T15:00:00+00:00", "ends_at": "2026-12-14T16:00:00+00:00" } ] } ] } }
```

## Audit log

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/audit-logs` | owner | `type?` = `booking`, `service` or `staff`. Each entry has a readable `subject` (`#12 · Casey Morgan · Corte y barba`) |

Entries: `booking.created`, `booking.rescheduled` (with before and after), `booking.confirmed`, `booking.cancelled`
(with `late`), `service.*`, `staff.*`.

## Notifications

What happens to a customer's booking reaches them in the **inbox** (in-app) and, if they want, as a **push** on their
phones. Each type can be turned on or off per channel ([ADR 0006](decisions/0006-notices-in-app-and-push.md)).

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/notifications` | the signed-in user | Own inbox, newest first, 20 per page; `unread=1` filters. `meta.unread` is the count for the badge. `title` and `body` come in the request's language |
| POST | `/notifications/{id}/read` | its user | Someone else's id is a 404 |
| POST | `/notifications/read-all` | the signed-in user | 204 |
| GET | `/notification-preferences` | the signed-in user | `{ confirmations, reminders, changes, news }`, each `{ push, in_app }`; unsaved ones come with their default |
| PUT | `/notification-preferences` | the signed-in user | Any subset, e.g. `{ "changes": { "push": false } }`; booleans only |
| POST | `/push-tokens` | the signed-in user | `token` (`ExponentPushToken[…]`), `platform` (`android`, `ios`), `locale?` (`es`, `en`). A device already registered moves to this user. 204 |
| DELETE | `/push-tokens` | the signed-in user | `token`; on sign-out or when push is turned off. 204 |

```json
{ "data": [ { "id": "9b1e…", "kind": "confirmed", "booking_id": 25,
  "title": "Reserva confirmada", "body": "Lumen Spa confirmó tu Piedras calientes del domingo 13 a las 10:00.",
  "read_at": null, "created_at": "2026-12-13T11:52:04+00:00" } ],
  "meta": { "unread": 1, "current_page": 1, "last_page": 1, "per_page": 20, "total": 1 } }
```

| `kind` | Sent when | Type (preference) |
|---|---|---|
| `created` | The team books for the customer | `confirmations` |
| `confirmed` | The team confirms a booking | `confirmations` |
| `cancelled` | The booking is cancelled (by the team, or by the customer: then "You cancelled…", inbox only) | `changes` |
| `rescheduled` | The booking moves (same rule for who did it) | `changes` |
| `reminder` | `bookings:remind`, hourly: active bookings starting within 24 hours, once each | `reminders` |

`news` is for announcements from the business; it is off by default. Push goes through the Expo push service only when
`EXPO_PUSH_ENABLED=true` (with `EXPO_ACCESS_TOKEN` if the Expo project requires it); a device Expo reports as
`DeviceNotRegistered` is removed.
