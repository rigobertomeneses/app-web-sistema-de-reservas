# 0005. Availability is a hint; the 409 is the guarantee

- Status: accepted
- Date: 2026-12-13

## Context

The redesigned app and panel grey out taken slots, which needs the busy times of each staff member. Customers must
not learn who booked them.

## Decision

`GET /availability?date=` returns, per active staff member, the busy intervals of that day in the business's
timezone: start and end only, no customer, service or booking id. Clients use it to draw the slots. Creating a
booking still goes through `ScheduleBooking`, which locks the staff member and answers 409 `slot_unavailable`.

## Consequences

- A slot shown as free can be taken a second later; clients keep handling the 409 with a clear message.
- The endpoint is read-only and cheap (one indexed query per day), so it can be refetched when the day changes.
- The same request also brings the API's language: `Accept-Language` (`es` or `en`) sets `message` and validation
  texts, while `code` stays stable for clients.

## Alternatives considered

- Returning free slots: the API would have to know opening hours and slot size, which this demo does not model.
- Letting customers read the full bookings list: it would leak other customers' data.
