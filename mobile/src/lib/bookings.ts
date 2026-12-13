import type { Booking } from '../api/types'

/** Upcoming = not cancelled and not finished yet, soonest first. Everything else is past, latest first. */
export function splitBookings(bookings: Booking[], now = Date.now()) {
  const upcoming = bookings
    .filter((b) => b.status !== 'cancelled' && Date.parse(b.ends_at) > now)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
  const ids = new Set(upcoming.map((b) => b.id))
  const past = bookings
    .filter((b) => !ids.has(b.id))
    .sort((a, b) => Date.parse(b.starts_at) - Date.parse(a.starts_at))
  return { upcoming, past }
}

/** Whether cancelling now would be flagged late by the API (inside the business's cutoff window). */
export function isLateCancellation(startsAt: string, cutoffHours: number, now = Date.now()): boolean {
  return Date.parse(startsAt) - now < cutoffHours * 3_600_000
}
