# 0006. Booking notices: inbox and Expo push, chosen per type by the customer

- Status: accepted
- Date: 2026-12-13

## Context

Customers need to know when the business confirms, cancels or moves a booking, and to be reminded the day before.
Some want it on the phone's lock screen, some only inside the app, and almost nobody wants promotions by default. The
customer app is built with Expo.

## Decision

- One Laravel notification, `BookingNotice`, with a `kind` (`created`, `confirmed`, `cancelled`, `rescheduled`,
  `reminder`). Its `via()` reads the customer's preferences: the `database` channel for the inbox and an
  `ExpoPushChannel` for the phone.
- Preferences live **on the account** (`users.notification_preferences`, only the changed values) and merge over
  `NotificationType::defaults()`, so they follow the customer to any device and a new type starts with its default.
- The inbox stores a **snapshot** (service, staff, business, time, timezone) and builds the text when it is read, in
  the request's language. Push messages use the language each device registered with.
- A change the customer made themselves only goes to the inbox: a push about your own tap is noise.
- Devices register an Expo push token (`push_tokens`, unique per device). The channel is **off by default**
  (`EXPO_PUSH_ENABLED`): local runs and tests never reach the network, and turning it on is configuration.
- Reminders come from a scheduled command (`bookings:remind`, hourly) that marks `bookings.reminded_at`.

## Consequences

- Turning a type off stops it at the source: the server does not create or send what the customer said no to.
- Renaming a service does not rewrite old notices; they tell what was true when they happened.
- The inbox row is written in the same request (sync connection), so the badge is right at once. The push goes
  through the queue after the transaction commits: a slow or failing push service never delays or breaks the answer.
  Production needs a queue worker (`php artisan queue:work`).

## Alternatives considered

- **Preferences only on the device:** simpler, but the server would still send everything and a second phone would
  not know the choices.
- **Firebase Cloud Messaging and APNs directly:** two integrations and credentials per platform; Expo's service
  fronts both for an Expo app.
