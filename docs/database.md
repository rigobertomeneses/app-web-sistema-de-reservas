# Database

SQLite locally and in the tests, MySQL in production ([ADR 0003](decisions/0003-sqlite-locally-mysql-in-production.md)).
The schema lives in `api/database/migrations/`; this page explains it and the rules the code adds on top.

## Diagram

```mermaid
erDiagram
    tenants ||--o{ users : "has"
    tenants ||--o{ services : "offers"
    tenants ||--o{ staff_members : "employs"
    tenants ||--o{ bookings : "owns"
    tenants ||--o{ audit_logs : "records"
    users |o--o| staff_members : "may log in as"
    users ||--o{ bookings : "books (customer_id)"
    services ||--o{ bookings : "booked as"
    staff_members ||--o{ bookings : "attends"
    users ||--o{ personal_access_tokens : "tokenable"
    users ||--o{ notifications : "notifiable"
    users ||--o{ push_tokens : "devices"
    users |o--o{ audit_logs : "did"

    tenants {
        bigint id PK
        string slug UK "X-Tenant header value"
        string name
        string timezone "IANA, default UTC"
        smallint cancellation_cutoff_hours "default 24"
        bool active
    }
    users {
        bigint id PK
        bigint tenant_id FK
        string name
        string email "unique per tenant"
        string role "owner | staff | customer"
        string password "bcrypt"
        json notification_preferences "only changed values"
    }
    services {
        bigint id PK
        bigint tenant_id FK
        string name
        text description
        smallint duration_minutes
        int price_cents
        bool active
    }
    staff_members {
        bigint id PK
        bigint tenant_id FK
        bigint user_id FK "nullable"
        string name
        bool active
    }
    bookings {
        bigint id PK
        bigint tenant_id FK
        bigint service_id FK
        bigint staff_member_id FK
        bigint customer_id FK "users.id"
        datetime starts_at "UTC"
        datetime ends_at "UTC"
        string status "pending | confirmed | cancelled"
        int price_cents "copied at booking time"
        text notes
        datetime cancelled_at
        bool cancelled_late
        datetime reminded_at "set by bookings:remind"
    }
    notifications {
        uuid id PK
        string type "BookingNotice"
        morph notifiable "users"
        text data "JSON snapshot"
        timestamp read_at
    }
    push_tokens {
        bigint id PK
        bigint user_id FK
        string token UK "ExponentPushToken[...]"
        string platform "android | ios"
        string locale "es | en"
    }
    audit_logs {
        bigint id PK
        bigint tenant_id FK
        bigint user_id FK "nullable"
        string action "booking.created, service.updated..."
        morph auditable "type + id"
        json changes
        timestamp created_at
    }
```

## Tables

| Table | What | Keys and indexes | On delete |
|---|---|---|---|
| `tenants` | A business. `slug` is what clients send in `X-Tenant`; `timezone` defines what "a day" is for its filters and slots | `slug` unique | Cascades to every table below |
| `users` | Everyone who signs in: owner, staff and customers of **one** tenant | `(tenant_id, email)` unique: the same email can be a customer of two businesses | Tenant cascade |
| `services` | What the business sells: duration and price in cents | `(tenant_id, active)` for the catalogue | Tenant cascade; a booked service cannot be deleted (restrict) |
| `staff_members` | Who attends. `user_id` links a staff member to a login (optional) | `(tenant_id, active)` | Tenant cascade; `user_id` set null |
| `bookings` | A customer's time with a staff member for a service | `(staff_member_id, starts_at, ends_at)` for the overlap check; `(tenant_id, status, starts_at)` for the panel lists; `(customer_id, starts_at)` for "my bookings" | Tenant cascade; service, staff and customer restrict |
| `audit_logs` | Append-only trail: who did what to which record | `(tenant_id, created_at)` for the timeline; `auditable` morph index | Tenant cascade; `user_id` set null |
| `notifications` | The in-app inbox (Laravel's table): a JSON snapshot of the booking per notice | `(notifiable_type, notifiable_id)` morph index | Kept; users are not deleted in this app |
| `push_tokens` | One Expo push token per device, with its platform and language | `token` unique: a phone that changes account moves to the new user | Cascades with the user |
| `personal_access_tokens` | Sanctum bearer tokens, one per device | `token` unique (SHA-256 hash) | Deleted on logout; rejected once `created_at` is older than `SANCTUM_EXPIRATION` minutes (7 days) and pruned daily by the scheduler |

`sessions`, `cache`, `cache_locks`, `jobs`, `job_batches` and `failed_jobs` are Laravel's own tables; the API is
stateless and only the rate limiter uses the cache. `jobs` holds the queued push notices until a worker
(`php artisan queue:work`) sends them; a push that keeps failing ends in `failed_jobs`.

## Rules the code adds

**Tenant isolation.** Every tenant-owned model uses the `BelongsToTenant` trait
(`app/Support/Tenancy/BelongsToTenant.php`): a global scope adds `where tenant_id = ?` to every query and `creating`
fills `tenant_id` from the current tenant. `ResolveTenant` sets that tenant from the `X-Tenant` header (active tenants
only), and `EnsureUserBelongsToTenant` rejects a token of another tenant with `tenant_mismatch`. Route model binding
runs after the tenant is resolved, so `/bookings/{id}` of another business is a 404, not a leak
([ADR 0001](decisions/0001-tenant-from-header-and-global-scope.md), [ADR 0002](decisions/0002-route-binding-after-tenant.md)).

**No double booking.** `ScheduleBooking` opens a transaction, locks the staff member's row (`lockForUpdate`) and checks
`Booking::overlapping()`: same staff member, status `pending` or `confirmed` (`BookingStatus::blocking()`),
`starts_at < new end` and `ends_at > new start`. A clash is a 409 `slot_unavailable`. Two requests for the same person
queue on the lock; requests for different people do not wait for each other.

**Times are UTC.** `starts_at` and `ends_at` are stored in UTC. Filters by day (`from`, `to`, `date`) are days of the
tenant's `timezone`, converted to a UTC range before querying.

**Money in cents.** `price_cents` is an integer; a booking copies the service price when it is made, so changing a
price does not rewrite past bookings.

**Status.** `pending` → `confirmed` (owner or staff) and `pending | confirmed` → `cancelled` (the customer for their
own, or the team). A cancellation inside `cancellation_cutoff_hours` sets `cancelled_late`. Cancelled bookings free the
slot because they are not in `blocking()`. A booking that already started cannot change (`booking_not_changeable`).

**Audit.** `AuditLog::record()` writes `booking.created`, `booking.rescheduled` (before and after), `booking.confirmed`,
`booking.cancelled` (with `late`), `service.created|updated` and `staff.created|updated` (with the changed fields).
Only the owner reads it (`GET /audit-logs`).

**Notices.** `users.notification_preferences` stores only what the customer changed; `NotificationType::defaults()`
fills the rest (confirmations, reminders and changes on in both channels, news off). `BookingNotice` checks them
before writing to `notifications` or calling Expo, and `bookings:remind` sets `reminded_at` so each booking is
reminded once ([ADR 0006](decisions/0006-notices-in-app-and-push.md)).

## Seed data

`php artisan migrate:fresh --seed` creates two fictional businesses, `northwind` (barbershop) and `lumen` (spa), each
with an owner (`owner@example.com`), a staff user (`staff@example.com`), customers (`customer@example.com` and others),
services, staff members and bookings around today in the business's timezone, and a few notices in the demo
customer's inbox. Every password is `password`. Data is
fictional (`example.com`).
