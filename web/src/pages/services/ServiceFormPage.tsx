import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useSave, useService } from '../../api/queries'
import type { Service } from '../../api/types'
import { Alert, Button, Card, ErrorState, Field, Input, Loading, PageBody, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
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
  const { t, locale } = useT()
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
      <PageHeader eyebrow={t('services.title')} title={service ? t('services.edit') : t('services.new')} />
      <PageBody>
      <Card className="max-w-2xl p-7">
        <form onSubmit={submit} className="space-y-5" noValidate>
          {save.isError && <Alert>{errorMessage(save.error, locale)}</Alert>}
          <Field label={t('services.name')} error={fieldError(save.error, 'name')}>
            <Input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label={t('services.description')} error={fieldError(save.error, 'description')}>
            <Input name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('services.duration')} error={fieldError(save.error, 'duration_minutes')}>
              <Input
                name="duration_minutes"
                type="number"
                min={5}
                max={480}
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })}
              />
            </Field>
            <Field label={t('services.price')} error={fieldError(save.error, 'price_cents')}>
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
          <label className="flex items-center gap-3 text-[15px]">
            <input type="checkbox" className="size-5 accent-primary" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            {t('services.active')}
          </label>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => navigate('/services')}>
              {t('action.back')}
            </Button>
            <Button type="submit" loading={save.isPending}>
              {save.isPending ? t('action.saving') : t('action.save')}
            </Button>
          </div>
        </form>
      </Card>
      </PageBody>
    </>
  )
}
