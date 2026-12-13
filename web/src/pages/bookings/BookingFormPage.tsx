import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { useAvailability, useBooking, useSave, useServices, useStaff } from '../../api/queries'
import type { Booking, User } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { Alert, Button, Card, ErrorState, Field, Input, Loading, PageBody, PageHeader, Select, Textarea } from '../../components/ui'
import { useT } from '../../i18n'
import { errorMessage, fieldError } from '../../lib/errors'
import { CustomerPicker } from './CustomerPicker'
import { businessDate, businessToday, formatMoney, formatTime, overlapsAny, slots, zonedInstant } from '../../lib/format'

/** One page for create and reschedule, on its own route (no modal): it can be linked, reloaded and tested. */
export function BookingFormPage() {
  const { id } = useParams()
  const bookingId = id ? Number(id) : undefined
  const booking = useBooking(bookingId)

  if (bookingId && booking.isPending) return <Loading />
  if (bookingId && booking.isError) return <ErrorState error={booking.error} onRetry={() => booking.refetch()} />

  return <BookingForm key={booking.data?.id ?? 'new'} booking={booking.data} />
}

function BookingForm({ booking }: { booking?: Booking }) {
  const { t, locale } = useT()
  const { timezone, business } = useSession()
  const navigate = useNavigate()
  const services = useServices()
  const staff = useStaff()
  const save = useSave<Record<string, unknown>>('bookings', booking?.id)
  // Taken once: which slots of today already passed does not need to tick while the form is open.
  const [now] = useState(() => Date.now())
  const [customer, setCustomer] = useState<User | null>(booking?.customer ?? null)
  const [form, setForm] = useState({
    service_id: booking ? String(booking.service.id) : '',
    staff_member_id: booking ? String(booking.staff_member.id) : '',
    date: booking ? businessDate(booking.starts_at, timezone) : businessToday(timezone),
    time: booking ? formatTime(booking.starts_at, timezone) : '',
    notes: booking?.notes ?? '',
  })
  const availability = useAvailability(form.date)

  const service = services.data?.data.find((s) => String(s.id) === form.service_id)
  const member = staff.data?.data.find((m) => String(m.id) === form.staff_member_id)
  // When rescheduling, the booking's own interval is not "busy" for itself.
  const ownStaff = booking && String(booking.staff_member.id) === form.staff_member_id
  const busy = (availability.data?.staff.find((s) => String(s.staff_member_id) === form.staff_member_id)?.busy ?? []).filter(
    (b) => !ownStaff || Date.parse(b.starts_at) !== Date.parse(booking.starts_at),
  )
  const ready = Boolean(service && member && form.date)
  const conflict = save.error instanceof ApiError && save.error.code === 'slot_unavailable'

  async function submit(event: FormEvent) {
    event.preventDefault()
    const body: Record<string, unknown> = {
      staff_member_id: Number(form.staff_member_id) || null,
      starts_at: form.time ? zonedInstant(form.date, form.time, timezone) : null,
      notes: form.notes || null,
    }
    if (!booking) {
      body.service_id = Number(form.service_id) || null
      body.customer_id = customer?.id ?? null
    }
    const result = (await save.mutateAsync(body).catch((error: unknown) => {
      if (error instanceof ApiError && error.code === 'slot_unavailable') availability.refetch()
      return null
    })) as { data: Booking } | null
    if (result) navigate(`/bookings/${result.data.id}`)
  }

  const set = (key: keyof typeof form, value: string) => {
    save.reset()
    setForm((current) => ({ ...current, [key]: value, ...(key !== 'time' && key !== 'notes' ? { time: '' } : {}) }))
  }

  if (services.isPending || staff.isPending) return <Loading />
  if (services.isError || staff.isError) return <ErrorState error={services.error ?? staff.error} />

  const title = booking ? t('form.editTitle', { id: booking.id }) : t('form.newTitle')
  const cancel = () => navigate(booking ? `/bookings/${booking.id}` : '/bookings')

  return (
    <>
      <PageHeader
        eyebrow={booking ? t('form.breadcrumbEdit', { id: booking.id }) : t('form.breadcrumb')}
        title={title}
        actions={
          <Button variant="secondary" onClick={cancel}>
            {t('action.cancel')}
          </Button>
        }
      />
      <PageBody>
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Card className="p-7">
            <form onSubmit={submit} className="space-y-6" noValidate>
              {save.isError && !conflict && <Alert>{errorMessage(save.error, locale)}</Alert>}
              <div className="grid gap-5 md:grid-cols-2">
                <Field label={t('form.customer')} error={fieldError(save.error, 'customer_id')}>
                  {booking ? (
                    <Input value={`${booking.customer.name} · ${booking.customer.email}`} disabled />
                  ) : (
                    <CustomerPickerField value={customer} onChange={setCustomer} />
                  )}
                </Field>
                <Field label={t('form.service')} error={fieldError(save.error, 'service_id')}>
                  <Select name="service_id" value={form.service_id} disabled={Boolean(booking)} onChange={(e) => set('service_id', e.target.value)}>
                    <option value="">{t('form.servicePick')}</option>
                    {services.data.data
                      .filter((s) => s.active || String(s.id) === form.service_id)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} · {s.duration_minutes} min · {formatMoney(s.price_cents, locale)}
                        </option>
                      ))}
                  </Select>
                </Field>
                <Field label={t('form.staff')} error={fieldError(save.error, 'staff_member_id')}>
                  <Select name="staff_member_id" value={form.staff_member_id} onChange={(e) => set('staff_member_id', e.target.value)}>
                    <option value="">{t('form.staffPick')}</option>
                    {staff.data.data
                      .filter((m) => m.active)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                  </Select>
                </Field>
                <Field label={t('form.date')}>
                  <Input name="date" type="date" value={form.date} min={businessToday(timezone)} onChange={(e) => set('date', e.target.value)} />
                </Field>
              </div>

              <fieldset>
                <legend className="mb-3 text-sm font-bold">{t('form.time')}</legend>
                {!ready ? (
                  <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">{t('form.timeHint')}</p>
                ) : availability.isPending ? (
                  <Loading />
                ) : (
                  <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-8">
                    {slots().map((time) => {
                      const start = zonedInstant(form.date, time, timezone)
                      const taken = overlapsAny(start, service!.duration_minutes, busy)
                      const past = Date.parse(start) <= now
                      const selected = form.time === time
                      const look = selected
                        ? conflict
                          ? 'border-danger bg-danger-soft text-danger'
                          : 'border-primary bg-primary text-on-primary'
                        : taken || past
                          ? 'border-transparent bg-canvas text-faint line-through'
                          : 'border-line bg-surface hover:border-primary'
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={(taken || past) && !selected}
                          aria-pressed={selected}
                          aria-label={taken ? t('form.busy', { time }) : time}
                          onClick={() => set('time', time)}
                          className={`h-11 rounded-full border text-[15px] font-bold transition disabled:cursor-not-allowed ${look}`}
                        >
                          {time}
                        </button>
                      )
                    })}
                  </div>
                )}
                {fieldError(save.error, 'starts_at') && (
                  <p className="mt-2 text-sm text-danger">{fieldError(save.error, 'starts_at')}</p>
                )}
              </fieldset>

              {conflict && (
                <Alert title={t('form.slotTaken')}>{t('form.slotTakenDetail', { staff: member?.name ?? '' })}</Alert>
              )}

              <Field label={t('form.notes')} hint={t('form.optional')} error={fieldError(save.error, 'notes')}>
                <Textarea name="notes" value={form.notes} placeholder={t('form.notesHint')} onChange={(e) => set('notes', e.target.value)} />
              </Field>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={cancel}>
                  {t('action.cancel')}
                </Button>
                <Button type="submit" loading={save.isPending}>
                  {save.isPending ? t('action.saving') : t('form.submit')}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="self-start p-7">
            <h2 className="mb-5 text-xl font-bold">{t('summary.title')}</h2>
            <dl className="space-y-4 text-[15px]">
              {[
                [t('form.service'), service?.name],
                [t('summary.duration'), service ? `${service.duration_minutes} min` : undefined],
                [t('form.staff'), member?.name],
                [t('form.time'), form.time ? `${form.date} · ${form.time}` : undefined],
                [t('col.price'), service ? formatMoney(booking?.price_cents ?? service.price_cents, locale) : undefined],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-bold">{value ?? '—'}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 border-t border-dashed border-line pt-4 text-sm leading-relaxed text-muted">
              {t('summary.note', { hours: business?.cancellation_cutoff_hours ?? 0 })}
            </p>
          </Card>
        </div>
      </PageBody>
    </>
  )
}

/** Field clones its child to pass the id; the picker forwards it to its input. */
function CustomerPickerField(props: { value: User | null; onChange: (customer: User | null) => void; id?: string; 'aria-invalid'?: boolean }) {
  return <CustomerPicker id={props.id} value={props.value} onChange={props.onChange} error={props['aria-invalid']} />
}
