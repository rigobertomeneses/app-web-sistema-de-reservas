import { useState } from 'react'
import { useParams } from 'react-router'
import { useBooking, useBookingAction } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { StatusBadge } from '../../components/StatusBadge'
import { Alert, Button, ButtonLink, Card, ErrorState, Loading, PageHeader } from '../../components/ui'
import { errorMessage } from '../../lib/errors'
import { formatDateTime, formatMoney } from '../../lib/format'

export function BookingDetailPage() {
  const id = Number(useParams().id)
  const booking = useBooking(id)
  const confirm = useBookingAction(id, 'confirm')
  const cancel = useBookingAction(id, 'cancel')
  const { managesTenant } = useSession()
  // Taken once per visit: whether a booking already started does not need to tick while the page is open.
  const [now] = useState(() => Date.now())

  if (booking.isPending) return <Loading />
  if (booking.isError) return <ErrorState error={booking.error} onRetry={() => booking.refetch()} />

  const b = booking.data
  const changeable = b.status !== 'cancelled' && new Date(b.starts_at).getTime() > now
  const actionError = confirm.error ?? cancel.error

  return (
    <>
      <PageHeader
        title={`Booking #${b.id}`}
        action={changeable ? <ButtonLink to={`/bookings/${b.id}/edit`}>Edit</ButtonLink> : undefined}
      />
      {actionError && <Alert>{errorMessage(actionError)}</Alert>}
      <Card>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          {[
            ['Status', <StatusBadge key="s" booking={b} />],
            ['When', `${formatDateTime(b.starts_at)} – ${formatDateTime(b.ends_at)}`],
            ['Service', b.service.name],
            ['Staff', b.staff_member.name],
            ['Customer', `${b.customer.name} (${b.customer.email})`],
            ['Price', formatMoney(b.price_cents)],
            ['Notes', b.notes ?? '—'],
            ['Cancelled at', b.cancelled_at ? formatDateTime(b.cancelled_at) : '—'],
          ].map(([label, value]) => (
            <div key={String(label)}>
              <dt className="text-slate-500">{label}</dt>
              <dd className="mt-1 font-medium text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
        {changeable && (
          <div className="mt-6 flex gap-3 border-t border-slate-100 pt-6">
            {managesTenant && b.status === 'pending' && (
              <Button onClick={() => confirm.mutate()} disabled={confirm.isPending}>
                Confirm
              </Button>
            )}
            <Button variant="danger" onClick={() => cancel.mutate()} disabled={cancel.isPending}>
              Cancel booking
            </Button>
          </div>
        )}
      </Card>
    </>
  )
}
