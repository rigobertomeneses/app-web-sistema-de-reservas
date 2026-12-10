import type { Booking } from '../api/types'

const styles: Record<Booking['status'], string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-slate-200 text-slate-700',
}

export function StatusBadge({ booking }: { booking: Pick<Booking, 'status' | 'cancelled_late'> }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles[booking.status]}`}>
        {booking.status}
      </span>
      {booking.cancelled_late && (
        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700">late</span>
      )}
    </span>
  )
}
