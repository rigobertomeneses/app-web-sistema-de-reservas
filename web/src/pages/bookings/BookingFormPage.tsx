import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useBooking, useSave, useServices, useStaff } from '../../api/queries'
import { Alert, Button, Card, ErrorState, Field, Input, Loading, PageHeader, Select } from '../../components/ui'
import { errorMessage, fieldError } from '../../lib/errors'
import { fromLocalInput, toLocalInput } from '../../lib/format'
import type { Booking } from '../../api/types'

/** One page for create and edit, on its own route (no modal): it can be linked, reloaded and tested. */
export function BookingFormPage() {
  const { id } = useParams()
  const bookingId = id ? Number(id) : undefined
  const booking = useBooking(bookingId)

  if (bookingId && booking.isPending) return <Loading />
  if (bookingId && booking.isError) return <ErrorState error={booking.error} onRetry={() => booking.refetch()} />

  return <BookingForm key={booking.data?.id ?? 'new'} booking={booking.data} />
}

function BookingForm({ booking }: { booking?: Booking }) {
  const navigate = useNavigate()
  const services = useServices()
  const staff = useStaff()
  const save = useSave<Record<string, unknown>>('bookings', booking?.id)
  const [form, setForm] = useState({
    service_id: booking ? String(booking.service.id) : '',
    staff_member_id: booking ? String(booking.staff_member.id) : '',
    starts_at: booking ? toLocalInput(booking.starts_at) : '',
    notes: booking?.notes ?? '',
  })

  async function submit(event: FormEvent) {
    event.preventDefault()
    const body: Record<string, unknown> = {
      staff_member_id: Number(form.staff_member_id),
      starts_at: form.starts_at ? fromLocalInput(form.starts_at) : '',
      notes: form.notes || null,
    }
    if (!booking) body.service_id = Number(form.service_id)
    const result = (await save.mutateAsync(body).catch(() => null)) as { data: Booking } | null
    if (result) navigate(`/bookings/${result.data.id}`)
  }

  if (services.isPending || staff.isPending) return <Loading />
  if (services.isError || staff.isError) return <ErrorState error={services.error ?? staff.error} />

  return (
    <>
      <PageHeader title={booking ? 'Edit booking' : 'New booking'} />
      <Card>
        <form onSubmit={submit} className="max-w-lg space-y-4" noValidate>
          {save.isError && <Alert>{errorMessage(save.error)}</Alert>}
          <Field label="Service" error={fieldError(save.error, 'service_id')}>
            <Select
              name="service_id"
              value={form.service_id}
              disabled={Boolean(booking)}
              onChange={(e) => setForm({ ...form, service_id: e.target.value })}
            >
              <option value="">Choose a service</option>
              {services.data.data
                .filter((service) => service.active || String(service.id) === form.service_id)
                .map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} · {service.duration_minutes} min
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Staff" error={fieldError(save.error, 'staff_member_id')}>
            <Select
              name="staff_member_id"
              value={form.staff_member_id}
              onChange={(e) => setForm({ ...form, staff_member_id: e.target.value })}
            >
              <option value="">Choose a person</option>
              {staff.data.data
                .filter((member) => member.active)
                .map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Starts at" error={fieldError(save.error, 'starts_at')}>
            <Input
              name="starts_at"
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
            />
          </Field>
          <Field label="Notes" error={fieldError(save.error, 'notes')}>
            <Input name="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <div className="flex gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Back
            </Button>
          </div>
        </form>
      </Card>
    </>
  )
}
