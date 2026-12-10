import { useSearchParams, Link } from 'react-router'
import { useBookings, useStaff } from '../../api/queries'
import { StatusBadge } from '../../components/StatusBadge'
import { Button, ButtonLink, Empty, ErrorState, Field, Input, Loading, PageHeader, Select } from '../../components/ui'
import { formatDateTime, formatMoney } from '../../lib/format'

export function BookingsListPage() {
  // Filters live in the URL: a filtered list can be shared, reloaded and navigated back to.
  const [params, setParams] = useSearchParams()
  const filters = {
    status: params.get('status') ?? '',
    staff_member_id: params.get('staff_member_id') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    page: Number(params.get('page') ?? 1),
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

  const meta = bookings.data?.meta

  return (
    <>
      <PageHeader title="Bookings" action={<ButtonLink to="/bookings/new">New booking</ButtonLink>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Field label="Status">
          <Select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </Field>
        <Field label="Staff">
          <Select value={filters.staff_member_id} onChange={(e) => setFilter('staff_member_id', e.target.value)}>
            <option value="">Everyone</option>
            {staff.data?.data.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="From">
          <Input type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
        </Field>
        <Field label="To">
          <Input type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
        </Field>
      </div>

      {bookings.isPending ? (
        <Loading />
      ) : bookings.isError ? (
        <ErrorState error={bookings.error} onRetry={() => bookings.refetch()} />
      ) : bookings.data.data.length === 0 ? (
        <Empty message="No bookings match these filters." action={<ButtonLink to="/bookings/new">New booking</ButtonLink>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Staff</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.data.data.map((booking) => (
                <tr key={booking.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link to={`/bookings/${booking.id}`} className="font-medium text-indigo-600 hover:underline">
                      {formatDateTime(booking.starts_at)}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{booking.service.name}</td>
                  <td className="px-4 py-3">{booking.staff_member.name}</td>
                  <td className="px-4 py-3">{booking.customer.name}</td>
                  <td className="px-4 py-3">{formatMoney(booking.price_cents)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge booking={booking} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-end gap-3 text-sm text-slate-600">
          <Button variant="secondary" disabled={meta.current_page <= 1} onClick={() => goToPage(meta.current_page - 1)}>
            Previous
          </Button>
          <span>
            Page {meta.current_page} of {meta.last_page}
          </span>
          <Button variant="secondary" disabled={meta.current_page >= meta.last_page} onClick={() => goToPage(meta.current_page + 1)}>
            Next
          </Button>
        </div>
      )}
    </>
  )
}
