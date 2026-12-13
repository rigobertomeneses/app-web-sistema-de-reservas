# Flows

How a request crosses the API (`api/`) and the panel (`web/`) in the flows that matter. Endpoints and error codes are
in [api.md](api.md); tables and indexes in [database.md](database.md). The customer app follows the same contract and
documents its own flows in
[saas-multitenant-mobile/docs/flows.md](https://github.com/rigobertomeneses/saas-multitenant-mobile/blob/main/docs/flows.md).

## 1. Every request: tenant, user, locale

```mermaid
sequenceDiagram
    participant C as Client (panel or app)
    participant RT as ResolveTenant
    participant SL as SetLocale
    participant AU as auth:sanctum
    participant EU as EnsureUserBelongsToTenant
    participant B as Route binding + controller
    C->>RT: X-Tenant: lumen, Authorization: Bearer …, Accept-Language: es
    RT->>RT: active tenant by slug → CurrentTenant (else 400 tenant_required / 404 tenant_not_found)
    RT->>SL: messages in es or en
    SL->>AU: token → user
    AU->>EU: user.tenant_id == current tenant? (else 403 tenant_mismatch)
    EU->>B: models load through the BelongsToTenant scope
    B-->>C: JSON resource, or {message, code, errors?}
```

The order is the security: binding runs **after** the tenant is set, so `/bookings/42` of another business is a 404
([ADR 0001](decisions/0001-tenant-from-header-and-global-scope.md),
[ADR 0002](decisions/0002-route-binding-after-tenant.md)).

## 2. Panel sign-in

1. `LoginPage` sends `POST /auth/login` with `X-Tenant` = the business slug (lowercased). The route is limited to five
   attempts a minute.
2. The API answers `{token, user, business}`. `useSession` keeps the session in `localStorage`
   (`turnia-panel-session`) with the business, whose `timezone` drives every date in the panel.
3. A **customer** gets their token revoked at once and the message "customers use the app" (`customer_in_panel`): the
   panel is for owner and staff.
4. Any later 401 or `tenant_mismatch` clears the session and the query cache and returns to the sign-in.

## 3. Today (dashboard)

`GET /dashboard?date=` (owner and staff) returns the day's counts, revenue, the agenda per staff member and the pending
bookings, for a day of the business's timezone. `TodayPage` draws one column per staff member (76 px per hour), lets
the team move between days and confirm pending bookings in place; confirming invalidates `dashboard`, `bookings` and
`audit`.

## 4. New booking or reschedule from the panel

```mermaid
sequenceDiagram
    participant P as BookingFormPage
    participant API
    participant A as ScheduleBooking (transaction)
    participant DB
    P->>API: GET /customers?search=, /services, /staff-members
    P->>API: GET /availability?staff_id&date
    API-->>P: busy intervals → past and busy slots struck through
    P->>API: POST /bookings {customer_id, service_id, staff_member_id, starts_at UTC}
    API->>A: policy bookForOthers (owner, staff)
    A->>DB: lock staff_members row (FOR UPDATE)
    A->>DB: overlapping(staff, start, end)?
    alt free
        A->>DB: insert booking (price copied), audit booking.created
        API-->>P: 201 → detail page
    else taken
        API-->>P: 409 slot_unavailable → inline alert, availability refetched
    end
```

Rescheduling is `PATCH /bookings/:id` through the same action, ignoring the booking itself in the overlap check and
auditing `booking.rescheduled` with the before and after.

## 5. Confirm and cancel

- **Confirm** (`POST /bookings/:id/confirm`, owner and staff): only a `pending` booking that has not started.
- **Cancel** (`POST /bookings/:id/cancel`, the team or the booking's own customer): a status change, never a delete.
  Inside the tenant's `cancellation_cutoff_hours` it is flagged `cancelled_late`; the panel's dialog says which one it
  will be before confirming. A booking that already started or is cancelled answers 409 `booking_not_changeable`.
- Both write to the audit log, and the freed slot shows as available at once because `cancelled` is not a blocking
  status.

## 6. Audit

`GET /audit-logs?type=booking|service|staff` (owner only) returns the timeline newest first, with who did it and the
record it touched. `AuditLogPage` groups it by day with a verb per action and the changed fields. Staff do not see the
menu entry (`OwnerOnly`) and the API answers 403 if they call it anyway.

## 7. Booking notices

```mermaid
sequenceDiagram
    participant T as Team (panel) or scheduler
    participant API
    participant N as BookingNotice
    participant DB
    participant X as Expo push service
    T->>API: confirm / cancel / reschedule / book for a customer (or bookings:remind, hourly)
    API->>DB: booking saved
    API->>N: notify(customer)
    N->>N: via(): customer's preferences for this type
    opt in_app on
        N->>DB: notifications (JSON snapshot)
    end
    opt push on, change not made by the customer, EXPO_PUSH_ENABLED
        N->>X: one message per device, in its language
        X-->>N: tickets; DeviceNotRegistered → push_tokens row deleted
    end
```

The app reads the inbox with `GET /notifications` (texts in the request's language, `meta.unread` for the badge),
marks entries read, and stores its choices with `PUT /notification-preferences`. Details in [api.md](api.md#notifications)
and [ADR 0006](decisions/0006-notices-in-app-and-push.md).
