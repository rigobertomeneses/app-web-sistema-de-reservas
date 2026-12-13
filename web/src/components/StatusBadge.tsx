import { AlertCircle, Check, Clock, X } from 'lucide-react'
import type { Booking } from '../api/types'
import { useT } from '../i18n'
import { statusKind } from '../lib/bookings'

const looks = {
  pending: { className: 'bg-warn-soft text-warn', icon: Clock },
  confirmed: { className: 'bg-ok-soft text-ok', icon: Check },
  cancelled: { className: 'bg-canvas text-muted', icon: X },
  cancelledLate: { className: 'bg-danger-soft text-danger', icon: AlertCircle },
} as const

export function StatusBadge({ booking }: { booking: Pick<Booking, 'status' | 'cancelled_late'> }) {
  const { t } = useT()
  const kind = statusKind(booking)
  const { className, icon: Icon } = looks[kind]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold whitespace-nowrap ${className}`}>
      <Icon className="size-3.5" aria-hidden />
      {t(`status.${kind}`)}
    </span>
  )
}
