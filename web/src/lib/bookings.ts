import type { Booking } from '../api/types'

export type StatusKind = 'pending' | 'confirmed' | 'cancelled' | 'cancelledLate'

/** The four states the UI tells apart: a late cancellation is a cancelled booking with its own look. */
export const statusKind = (booking: Pick<Booking, 'status' | 'cancelled_late'>): StatusKind =>
  booking.status === 'cancelled' && booking.cancelled_late ? 'cancelledLate' : booking.status
