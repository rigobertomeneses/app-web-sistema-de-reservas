import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useSave, useService } from '../../api/queries'
import type { Service } from '../../api/types'
import { Alert, Button, Card, ErrorState, Field, Input, Loading, PageHeader } from '../../components/ui'
import { errorMessage, fieldError } from '../../lib/errors'

export function ServiceFormPage() {
  const { id } = useParams()
  const serviceId = id ? Number(id) : undefined
  const service = useService(serviceId)

  if (serviceId && service.isPending) return <Loading />
  if (serviceId && service.isError) return <ErrorState error={service.error} onRetry={() => service.refetch()} />

  return <ServiceForm key={service.data?.id ?? 'new'} service={service.data} />
}

function ServiceForm({ service }: { service?: Service }) {
  const navigate = useNavigate()
  const save = useSave<Record<string, unknown>>('services', service?.id)
  const [form, setForm] = useState({
    name: service?.name ?? '',
    description: service?.description ?? '',
    duration_minutes: String(service?.duration_minutes ?? 30),
    price: service ? (service.price_cents / 100).toFixed(2) : '',
    active: service?.active ?? true,
  })

  async function submit(event: FormEvent) {
    event.preventDefault()
    const ok = await save
      .mutateAsync({
        name: form.name,
        description: form.description || null,
        duration_minutes: Number(form.duration_minutes),
        price_cents: Math.round(Number(form.price) * 100),
        active: form.active,
      })
      .then(() => true)
      .catch(() => false)
    if (ok) navigate('/services')
  }

  return (
    <>
      <PageHeader title={service ? 'Edit service' : 'New service'} />
      <Card>
        <form onSubmit={submit} className="max-w-lg space-y-4" noValidate>
          {save.isError && <Alert>{errorMessage(save.error)}</Alert>}
          <Field label="Name" error={fieldError(save.error, 'name')}>
            <Input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Description" error={fieldError(save.error, 'description')}>
            <Input name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Duration (minutes)" error={fieldError(save.error, 'duration_minutes')}>
              <Input
                name="duration_minutes"
                type="number"
                min={5}
                max={480}
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })}
              />
            </Field>
            <Field label="Price" error={fieldError(save.error, 'price_cents')}>
              <Input
                name="price"
                type="number"
                min={0}
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            Available for booking
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/services')}>
              Back
            </Button>
          </div>
        </form>
      </Card>
    </>
  )
}
