import { Check, ChevronRight, Clock, Plus, X } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useBookings, useStaff } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { SearchBox } from '../../components/SearchBox'
import { StatusBadge } from '../../components/StatusBadge'
import { Button, ButtonLink, Card, Empty, ErrorState, Input, Loading, PageBody, PageHeader, Pills, Select } from '../../components/ui'
import { useT } from '../../i18n'
import { formatDayTime, formatMoney } from '../../lib/format'

type StatusTab = '' | 'pending' | 'confirmed' | 'cancelled'

/** Page numbers around the current one: 1 … 4 5 6 … 12. */
function pageWindow(current: number, last: number): (number | '…')[] {
  const pages = new Set([1, last, current - 1, current, current + 1].filter((p) => p >= 1 && p <= last))
  const sorted = [...pages].sort((a, b) => a - b)
  return sorted.flatMap((page, i) => (i > 0 && page - sorted[i - 1] > 1 ? ['…' as const, page] : [page]))
}

export function BookingsListPage() {
  const { t, locale } = useT()
  const { timezone } = useSession()
  const navigate = useNavigate()
  // Filters live in the URL: a filtered list can be shared, reloaded and navigated back to.
  const [params, setParams] = useSearchParams()
  const filters = {
    status: (params.get('status') ?? '') as StatusTab,
    staff_member_id: params.get('staff_member_id') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    search: params.get('search') ?? '',
    page: Number(params.get('page') ?? 1),
    per_page: 10,
  }
  const bookings = useBookings(filters)
  const staff = useStaff()

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next)
  }

  function goToPage(page: number) {
    const next = new URLSearchParams(params)
    next.set('page', String(page))
    setParams(next)
  }

  const counts = bookings.data?.counts
  const meta = bookings.data?.meta
  const tab = (key: Exclude<StatusTab, ''>) => `${t(`statusTab.${key}`)}${counts ? ` · ${counts[key]}` : ''}`

  return (
    <>
      <PageHeader
        eyebrow={meta ? t('bookings.eyebrow', { count: meta.total }) : ' '}
        title={t('bookings.title')}
        actions={
          <>
            <SearchBox key={filters.search} />
            <ButtonLink to="/bookings/new" icon={Plus}>
              {t('action.newBooking')}
            </ButtonLink>
          </>
        }
      />
      <PageBody>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <Pills<StatusTab>
            label={t('col.status')}
            value={filters.status}
            onChange={(value) => setFilter('status', value)}
            options={[
              { value: '', label: `${t('bookings.all')}${counts ? ` · ${counts.all}` : ''}` },
              { value: 'pending', label: tab('pending'), icon: Clock },
              { value: 'confirmed', label: tab('confirmed'), icon: Check },
              { value: 'cancelled', label: tab('cancelled'), icon: X },
            ]}
          />
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <div className="w-56">
              <label htmlFor="filter-staff" className="sr-only">
                {t('col.staff')}
              </label>
              <Select id="filter-staff" value={filters.staff_member_id} onChange={(e) => setFilter('staff_member_id', e.target.value)}>
                <option value="">{t('bookings.staffAll')}</option>
                {staff.data?.data.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-44">
              <Input type="date" aria-label={t('bookings.from')} title={t('bookings.from')} value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
            </div>
            <div className="w-44">
              <Input type="date" aria-label={t('bookings.to')} title={t('bookings.to')} value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter('to', e.target.value)} />
            </div>
          </div>
        </div>

        {filters.search && (
          <p className="mb-4 flex items-center gap-2 text-[15px]">
            {t('bookings.searching', { q: filters.search })}
            <button
              onClick={() => setFilter('search', '')}
              aria-label={t('bookings.clearSearch')}
              className="flex size-7 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </p>
        )}

        {bookings.isPending ? (
          <Loading />
        ) : bookings.isError ? (
          <ErrorState error={bookings.error} onRetry={() => bookings.refetch()} />
        ) : bookings.data.data.length === 0 ? (
          <Empty
            message={t('bookings.empty')}
            action={
              <ButtonLink to="/bookings/new" icon={Plus}>
                {t('action.newBooking')}
              </ButtonLink>
            }
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[15px]">
                <thead className="border-b border-line text-sm text-muted">
                  <tr>
                    {(['customer', 'service', 'staff', 'when', 'price', 'status'] as const).map((col) => (
                      <th key={col} scope="col" className="px-5 py-4 font-bold">
                        {t(`col.${col}`)}
                      </th>
                    ))}
                    <th scope="col">
                      <span className="sr-only">{t('action.edit')}</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {bookings.data.data.map((booking) => (
                    <tr
                      key={booking.id}
                      className="cursor-pointer transition hover:bg-canvas"
                      onClick={() => navigate(`/bookings/${booking.id}`)}
                    >
                      <td className="px-5 py-4">
                        <Link to={`/bookings/${booking.id}`} className="font-bold hover:underline" onClick={(e) => e.stopPropagation()}>
                          {booking.customer.name}
                        </Link>
                        <span className="block text-sm text-faint">#{booking.id}</span>
                      </td>
                      <td className="px-5 py-4">{booking.service.name}</td>
                      <td className="px-5 py-4">{booking.staff_member.name}</td>
                      <td className="px-5 py-4 whitespace-nowrap">{formatDayTime(booking.starts_at, timezone, locale)}</td>
                      <td className="px-5 py-4 font-bold">{formatMoney(booking.price_cents, locale)}</td>
                      <td className="px-5 py-4">
                        <StatusBadge booking={booking} />
                      </td>
                      <td className="pr-5 text-faint">
                        <ChevronRight className="size-5" aria-hidden />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
                <p className="text-sm text-muted">
                  {t('bookings.showing', { from: meta.from ?? 0, to: meta.to ?? 0, total: meta.total })}
                </p>
                {meta.last_page > 1 && (
                  <nav aria-label="Pagination" className="flex items-center gap-2">
                    <Button variant="secondary" disabled={meta.current_page <= 1} onClick={() => goToPage(meta.current_page - 1)}>
                      {t('action.previous')}
                    </Button>
                    {pageWindow(meta.current_page, meta.last_page).map((page, i) =>
                      page === '…' ? (
                        <span key={`gap-${i}`} className="px-1 text-muted">
                          …
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          aria-current={page === meta.current_page ? 'page' : undefined}
                          className={`size-11 rounded-full text-sm font-bold ${
                            page === meta.current_page ? 'bg-ink text-canvas' : 'border border-line bg-surface hover:bg-canvas'
                          }`}
                        >
                          {page}
                        </button>
                      ),
                    )}
                    <Button
                      variant="secondary"
                      disabled={meta.current_page >= meta.last_page}
                      onClick={() => goToPage(meta.current_page + 1)}
                    >
                      {t('action.next')}
                    </Button>
                  </nav>
                )}
              </div>
            )}
          </Card>
        )}
      </PageBody>
    </>
  )
}
