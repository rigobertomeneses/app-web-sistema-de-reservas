import { CalendarClock, Check, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useBooking, useBookingAction } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { StatusBadge } from '../../components/StatusBadge'
import { Alert, Avatar, Button, ButtonLink, Card, Dialog, ErrorState, Loading, PageBody, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { errorMessage } from '../../lib/errors'
import { formatDayTime, formatMoney, formatTime } from '../../lib/format'

export function BookingDetailPage() {
  const id = Number(useParams().id)
  const { t, locale } = useT()
  const { managesTenant, timezone, business } = useSession()
  const booking = useBooking(id)
  const confirm = useBookingAction(id, 'confirm')
  const cancel = useBookingAction(id, 'cancel')
  const [asking, setAsking] = useState(false)
  // Taken once per visit: whether a booking already started does not need to tick while the page is open.
  const [now] = useState(() => Date.now())

  if (booking.isPending) return <Loading />
  if (booking.isError) {
    return (
      <PageBody>
        <ErrorState error={booking.error} onRetry={() => booking.refetch()} />
      </PageBody>
    )
  }

  const b = booking.data
  const changeable = b.status !== 'cancelled' && Date.parse(b.starts_at) > now
  const cutoff = business?.cancellation_cutoff_hours ?? 0
  const late = Date.parse(b.starts_at) - now < cutoff * 3_600_000
  const actionError = confirm.error ?? cancel.error

  return (
    <>
      <PageHeader
        eyebrow={
          <Link to="/bookings" className="hover:underline">
            {t('nav.bookings')} / #{b.id}
          </Link>
        }
        title={t('detail.title', { id: b.id })}
        actions={
          changeable && (
            <>
              <ButtonLink to={`/bookings/${b.id}/edit`} variant="secondary" icon={CalendarClock}>
                {t('detail.reschedule')}
              </ButtonLink>
              <Button variant="secondary" icon={X} onClick={() => setAsking(true)} className="text-danger">
                {t('detail.cancel')}
              </Button>
              {managesTenant && b.status === 'pending' && (
                <Button icon={Check} onClick={() => confirm.mutate()} loading={confirm.isPending}>
                  {t('action.confirm')}
                </Button>
              )}
            </>
          )
        }
      />
      <PageBody>
        {actionError && (
          <div className="mb-5">
            <Alert>{errorMessage(actionError, locale)}</Alert>
          </div>
        )}
        <Card className="max-w-3xl p-7">
          <div className="mb-6 flex items-center gap-4 border-b border-line pb-6">
            <Avatar name={b.customer.name} />
            <div className="flex-1">
              <p className="text-lg font-bold">{b.customer.name}</p>
              <p className="text-muted">{b.customer.email}</p>
            </div>
            <StatusBadge booking={b} />
          </div>
          <dl className="grid gap-x-8 gap-y-5 text-[15px] sm:grid-cols-2">
            {[
              [t('detail.when'), `${formatDayTime(b.starts_at, timezone, locale)} – ${formatTime(b.ends_at, timezone)}`],
              [t('col.service'), b.service.name],
              [t('col.staff'), b.staff_member.name],
              [t('col.price'), formatMoney(b.price_cents, locale)],
              [t('detail.notes'), b.notes ?? '—'],
              [t('detail.cancelledAt'), b.cancelled_at ? formatDayTime(b.cancelled_at, timezone, locale) : '—'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="mt-1 font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </PageBody>

      <Dialog open={asking} title={t('cancel.title', { id: b.id })} onClose={() => setAsking(false)}>
        <p className={`text-[15px] ${late ? 'text-danger' : 'text-muted'}`}>
          {late ? t('cancel.late', { hours: cutoff }) : t('cancel.free', { hours: cutoff })}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setAsking(false)}>
            {t('cancel.keep')}
          </Button>
          <Button
            variant="danger"
            loading={cancel.isPending}
            onClick={() => cancel.mutate(undefined, { onSettled: () => setAsking(false) })}
          >
            {t('cancel.yes')}
          </Button>
        </div>
      </Dialog>
    </>
  )
}
