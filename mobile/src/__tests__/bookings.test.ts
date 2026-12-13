import type { Booking } from '../api/types'
import { isLateCancellation, splitBookings } from '../lib/bookings'

const at = (id: number, starts: string, status: Booking['status'] = 'pending') =>
  ({ id, status, starts_at: starts, ends_at: new Date(Date.parse(starts) + 30 * 60_000).toISOString() }) as Booking

describe('my bookings', () => {
  const now = Date.parse('2030-05-10T12:00:00Z')

  it('splits upcoming (soonest first) from past and cancelled (latest first)', () => {
    const { upcoming, past } = splitBookings(
      [at(1, '2030-05-12T10:00:00Z'), at(2, '2030-05-11T10:00:00Z'), at(3, '2030-05-09T10:00:00Z'), at(4, '2030-05-13T10:00:00Z', 'cancelled')],
      now,
    )
    expect(upcoming.map((b) => b.id)).toEqual([2, 1])
    expect(past.map((b) => b.id)).toEqual([4, 3])
  })

  it('warns about a late cancellation inside the cutoff window only', () => {
    expect(isLateCancellation('2030-05-11T06:00:00Z', 24, now)).toBe(true)
    expect(isLateCancellation('2030-05-11T13:00:00Z', 24, now)).toBe(false)
  })
})
