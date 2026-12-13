# 0011. Busy slots from the API, times in the business's timezone

- Status: accepted
- Date: 2026-12-13
- Supersedes: [0010](0010-api-decides-availability.md)

## Context

The redesign (see `docs/design/`) greys out taken slots before the customer picks one, and the API now offers
`GET /availability?date=`: busy intervals per staff member for one day of the business, without customer data. The
first version also picked times in the phone's timezone, so a customer travelling would book the wrong hour.

## Decision

- The booking screen asks for the busy intervals of the chosen day and strikes through every slot that overlaps one,
  with the same rule as the API (`[start, end)` intervals; touching ones do not overlap). With "Anyone", a slot is free
  while at least one person is, and the booking goes to the first free one.
- Days and times are shown and picked in the **business's** timezone, which comes with the sign-in answer
  (`tenant.timezone`). `zonedInstant()` turns "2026-12-14 14:00 in America/Mexico_City" into a UTC instant with `Intl`,
  daylight saving included; no date library.
- The 409 `slot_unavailable` stays the only guarantee: on a 409 the app shows the message and refetches availability.

## Consequences

- Customers rarely meet a 409, and when they do the grid updates by itself.
- Opening hours (09:00 to 18:00) and the 30-minute step are constants of the app: the API does not model schedules.

## Alternatives considered

- Asking the API for free slots: it would have to own opening hours and slot sizes, out of scope for this demo.
- A date library (date-fns-tz, Luxon): `Intl` covers what the app needs and Hermes supports the `timeZone` option.
