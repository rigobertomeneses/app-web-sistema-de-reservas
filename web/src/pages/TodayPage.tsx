import { ChevronLeft, ChevronRight, Clock, Plus, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { useBookingAction, useBookings, useDashboard, useStaff } from '../api/queries'
import type { Booking, Dashboard } from '../api/types'
import { useSession } from '../auth/useSession'
import { SearchBox } from '../components/SearchBox'
import { Avatar, Button, ButtonLink, Card, ErrorState, Loading, PageBody, PageHeader, Select } from '../components/ui'
import { useT } from '../i18n'
import { statusKind } from '../lib/bookings'
import {
  addDays,
  businessDate,
  businessToday,
  formatDay,
  formatLongDate,
  formatMoney,
  formatTime,
  minutesOfDay,
  shortName,
  signed,
  weekdayName,
} from '../lib/format'

const OPEN = 9
const CLOSE = 18
const HOUR_PX = 76

/** "Today": the day's indicators, one agenda column per staff member and the bookings waiting for confirmation. */
export function TodayPage() {
  const { timezone } = useSession()
  const { t, locale } = useT()
  const [params, setParams] = useSearchParams()
  const today = businessToday(timezone)
  const date = params.get('date') ?? today
  const staffFilter = params.get('staff') ?? ''

  const dashboard = useDashboard(date)
  const day = useBookings({ from: date, to: date, per_page: 100 })
  const staff = useStaff()

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value && !(key === 'date' && value === today)) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const longDate = formatLongDate(date, locale)
  const title = date === today ? t('today.title', { date: longDate }) : longDate.charAt(0).toUpperCase() + longDate.slice(1)

  return (
    <>
      <PageHeader
        hero
        eyebrow={t('today.eyebrow')}
        title={title}
        actions={
          <>
            <SearchBox onHero />
            <ButtonLink to="/bookings/new" icon={Plus} variant="onHero">
              {t('action.newBooking')}
            </ButtonLink>
          </>
        }
      />
      <PageBody overlap>
        {dashboard.isError ? (
          <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />
        ) : (
          <Kpis data={dashboard.data} date={date} />
        )}

        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_400px]">
          <Card className="p-6">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Button variant="secondary" className="w-11 px-0" aria-label={t('today.previousDay')} onClick={() => setParam('date', addDays(date, -1))}>
                <ChevronLeft className="size-4" aria-hidden />
              </Button>
              <Button variant={date === today ? 'primary' : 'secondary'} onClick={() => setParam('date', today)}>
                {t('today.goToday')}
              </Button>
              <Button variant="secondary" className="w-11 px-0" aria-label={t('today.nextDay')} onClick={() => setParam('date', addDays(date, 1))}>
                <ChevronRight className="size-4" aria-hidden />
              </Button>
              <div className="ml-auto w-56">
                <label className="sr-only" htmlFor="staff-filter">
                  {t('form.staff')}
                </label>
                <Select id="staff-filter" value={staffFilter} onChange={(e) => setParam('staff', e.target.value)}>
                  <option value="">{t('today.allStaff')}</option>
                  {staff.data?.data.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            {day.isPending || staff.isPending ? (
              <Loading />
            ) : day.isError || staff.isError ? (
              <ErrorState error={day.error ?? staff.error} onRetry={() => day.refetch()} />
            ) : (
              <Agenda
                bookings={day.data.data}
                columns={staff.data.data.filter((m) => m.active && (!staffFilter || String(m.id) === staffFilter))}
                timezone={timezone}
              />
            )}
          </Card>
          <PendingPanel from={today} timezone={timezone} locale={locale} />
        </div>
      </PageBody>
    </>
  )
}

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: 'ok' | 'warn' | 'muted' | 'danger' }) {
  const color = { ok: 'text-ok', warn: 'text-warn', muted: 'text-muted', danger: 'text-danger' }[tone]
  return (
    <Card className="px-6 py-5">
      <p className="text-[15px] text-muted">{label}</p>
      <p className="mt-2 text-[34px] leading-none font-extrabold tracking-tight">{value}</p>
      <p className={`mt-3 text-sm font-bold ${color}`}>{hint}</p>
    </Card>
  )
}

function Kpis({ data, date }: { data?: Dashboard; date: string }) {
  const { t, locale } = useT()
  if (!data) {
    return <div className="grid h-[136px] gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" />
  }
  const delta = data.bookings_today - data.bookings_same_day_last_week
  const base = data.revenue_previous_week_cents
  const revenueDelta = base > 0 ? Math.round(((data.revenue_week_cents - base) / base) * 100) : null

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        label={t('today.kpi.bookings')}
        value={String(data.bookings_today)}
        hint={t('today.kpi.bookingsDelta', { delta: signed(delta), weekday: weekdayName(date, locale) })}
        tone={delta < 0 ? 'danger' : 'ok'}
      />
      <Kpi
        label={t('today.kpi.pending')}
        value={String(data.pending_to_confirm)}
        hint={data.pending_to_confirm > 0 ? t('today.kpi.pendingHint') : t('today.kpi.pendingNone')}
        tone={data.pending_to_confirm > 0 ? 'warn' : 'ok'}
      />
      <Kpi
        label={t('today.kpi.revenue')}
        value={formatMoney(data.revenue_week_cents, locale)}
        hint={revenueDelta === null ? t('today.kpi.revenueNoBase') : t('today.kpi.revenueDelta', { delta: signed(revenueDelta) })}
        tone={revenueDelta === null ? 'muted' : revenueDelta < 0 ? 'danger' : 'ok'}
      />
      <Kpi
        label={t('today.kpi.late')}
        value={String(data.late_cancellations_month)}
        hint={t('today.kpi.lateHint')}
        tone="muted"
      />
    </div>
  )
}

const blockLook = {
  confirmed: 'border-primary bg-primary-soft',
  pending: 'border-accent bg-accent-soft',
  cancelled: 'border-faint/50 bg-canvas text-faint line-through',
  cancelledLate: 'border-danger bg-danger-soft text-muted line-through',
} as const

function Agenda({ bookings, columns, timezone }: { bookings: Booking[]; columns: { id: number; name: string }[]; timezone: string }) {
  const { t } = useT()
  // Opening hours grow to fit a booking outside 09:00–18:00, so nothing on the day is hidden.
  const minutes = bookings.map((b) => [minutesOfDay(b.starts_at, timezone), minutesOfDay(b.ends_at, timezone) || 24 * 60])
  const open = Math.min(OPEN, ...minutes.map(([start]) => Math.floor(start / 60)))
  const close = Math.max(CLOSE, ...minutes.map(([, end]) => Math.ceil(end / 60)))
  const hours = Array.from({ length: close - open }, (_, i) => open + i)
  const height = hours.length * HOUR_PX

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[560px]" style={{ gridTemplateColumns: `56px repeat(${Math.max(columns.length, 1)}, minmax(200px, 1fr))` }}>
        <div />
        {columns.map((member) => {
          const count = bookings.filter((b) => b.staff_member.id === member.id && b.status !== 'cancelled').length
          return (
            <div key={member.id} className="flex items-center gap-3 border-b border-line px-2 pb-3">
              <Avatar name={member.name} size="sm" />
              <span className="font-bold">{member.name}</span>
              <span className="ml-auto text-sm text-muted">{t('today.slots', { count })}</span>
            </div>
          )
        })}
        <div className="relative" style={{ height }}>
          {hours.map((hour, i) => (
            <span key={hour} className="absolute -translate-y-2 text-sm text-faint" style={{ top: i * HOUR_PX + 8 }}>
              {hour}:00
            </span>
          ))}
        </div>
        {columns.map((member) => (
          <div key={member.id} className="relative border-l border-line" style={{ height }}>
            {hours.map((hour, i) => (
              <div key={hour} className="absolute inset-x-0 border-t border-line/70" style={{ top: i * HOUR_PX }} />
            ))}
            {bookings
              .filter((b) => b.staff_member.id === member.id)
              .map((booking) => {
                const start = minutesOfDay(booking.starts_at, timezone)
                const end = minutesOfDay(booking.ends_at, timezone) || 24 * 60
                const kind = statusKind(booking)
                const height = Math.max(((end - start) / 60) * HOUR_PX - 6, 30)
                return (
                  <Link
                    key={booking.id}
                    to={`/bookings/${booking.id}`}
                    aria-label={t('bookings.open', { id: booking.id })}
                    className={`absolute inset-x-2 overflow-hidden rounded-xl border-l-4 px-3 py-1.5 text-sm transition hover:shadow-md ${blockLook[kind]}`}
                    style={{ top: ((start - open * 60) / 60) * HOUR_PX + 3, height }}
                  >
                    <span className="block truncate font-bold">
                      {formatTime(booking.starts_at, timezone)} · {booking.service.name}
                    </span>
                    {/* A 30-minute block fits one line: the customer is in the link's detail page and its label. */}
                    {height >= 48 && <span className="block truncate text-muted">{shortName(booking.customer.name)}</span>}
                  </Link>
                )
              })}
          </div>
        ))}
      </div>
      {bookings.length === 0 && <p className="mt-4 text-center text-sm text-muted">{t('today.emptyDay')}</p>}
    </div>
  )
}

function PendingPanel({ from, timezone, locale }: { from: string; timezone: string; locale: 'es' | 'en' }) {
  const { t } = useT()
  const pending = useBookings({ status: 'pending', from, per_page: 6 })

  return (
    <Card className="self-start p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('today.pending.title')}</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-3 py-1 text-[13px] font-bold text-warn">
          <Clock className="size-3.5" aria-hidden />
          {t('status.pending')}
        </span>
      </div>
      <p className="mt-1 text-[15px] text-muted">{t('today.pending.subtitle')}</p>
      {pending.isPending ? (
        <Loading />
      ) : pending.isError ? (
        <ErrorState error={pending.error} onRetry={() => pending.refetch()} />
      ) : pending.data.data.length === 0 ? (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted">
          <Users className="size-4" aria-hidden />
          {t('today.pending.none')}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {pending.data.data.map((booking) => (
            <PendingRow key={booking.id} booking={booking} timezone={timezone} locale={locale} />
          ))}
        </ul>
      )}
    </Card>
  )
}

function PendingRow({ booking, timezone, locale }: { booking: Booking; timezone: string; locale: 'es' | 'en' }) {
  const { t } = useT()
  const confirm = useBookingAction(booking.id, 'confirm')
  const today = businessToday(timezone)
  const day = businessDate(booking.starts_at, timezone)
  const when = day === today ? t('nav.today') : formatDay(booking.starts_at, timezone, locale)

  return (
    <li className="flex items-center gap-3 py-4">
      <Avatar name={booking.customer.name} />
      <Link to={`/bookings/${booking.id}`} className="min-w-0 flex-1 hover:underline">
        <p className="truncate">
          <strong>{shortName(booking.customer.name)}</strong> · {booking.service.name}
        </p>
        <p className="text-sm text-muted">
          {when} {formatTime(booking.starts_at, timezone)} · {booking.staff_member.name.split(' ')[0]}
        </p>
      </Link>
      <Button
        onClick={() => confirm.mutate()}
        loading={confirm.isPending}
        aria-label={`${t('action.confirm')} #${booking.id}`}
        title={confirm.isError ? t('error.booking_not_changeable') : undefined}
      >
        {t('action.confirm')}
      </Button>
    </li>
  )
}
