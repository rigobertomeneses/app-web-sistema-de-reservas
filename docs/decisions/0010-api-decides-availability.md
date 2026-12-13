# 0010. The API is the only judge of availability

- Status: superseded by [0004](0011-availability-hint-in-business-timezone.md)
- Date: 2026-12-13

## Context

Two customers can pick the same time with the same staff member at the same moment. Any list of free slots shown by
the app is stale as soon as it is drawn.

## Decision

The app offers half-hour slots for the next 7 days and sends the chosen instant. The API checks the overlap inside a
transaction and answers 409 `slot_unavailable` when the slot is taken. The app turns that code into a clear message
and keeps the form so the customer can pick another time.

## Consequences

- There is no availability logic to keep in sync between the API, the panel and the app.
- A customer can pick a taken slot and only learn it on submit. It is acceptable for a demo; a real product would add
  an availability endpoint to grey out busy slots.

## Alternatives considered

- Computing free slots on the device from the bookings list: the customer cannot see other customers' bookings, and
  it would still race.
