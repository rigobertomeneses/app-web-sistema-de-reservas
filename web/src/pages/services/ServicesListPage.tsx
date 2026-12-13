import { Clock, Pencil, Plus, Tag } from 'lucide-react'
import { Link } from 'react-router'
import { useServices } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { ButtonLink, Empty, ErrorState, Loading, PageBody, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { formatMoney } from '../../lib/format'

export function ServicesListPage() {
  const services = useServices()
  const { isOwner } = useSession()
  const { t, locale } = useT()
  const add = isOwner ? (
    <ButtonLink to="/services/new" icon={Plus}>
      {t('services.new')}
    </ButtonLink>
  ) : undefined

  return (
    <>
      <PageHeader eyebrow={t('services.eyebrow')} title={t('services.title')} actions={add} />
      <PageBody>
        {services.isPending ? (
          <Loading />
        ) : services.isError ? (
          <ErrorState error={services.error} onRetry={() => services.refetch()} />
        ) : services.data.data.length === 0 ? (
          <Empty message={t('services.empty')} action={add} />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {services.data.data.map((service) => (
              <li key={service.id} className="flex flex-col rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-link">
                    <Tag className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold">{service.name}</h2>
                    {service.description && <p className="mt-1 text-sm text-muted">{service.description}</p>}
                  </div>
                  {!service.active && (
                    <span className="rounded-full bg-canvas px-3 py-1 text-xs font-bold text-muted">{t('services.inactive')}</span>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="flex items-center gap-1.5 text-sm text-muted">
                    <Clock className="size-4" aria-hidden />
                    {service.duration_minutes} min
                  </span>
                  <span className="text-lg font-extrabold">{formatMoney(service.price_cents, locale)}</span>
                </div>
                {isOwner && (
                  <Link
                    to={`/services/${service.id}/edit`}
                    className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-bold text-link hover:underline"
                  >
                    <Pencil className="size-4" aria-hidden />
                    {t('action.edit')}
                    <span className="sr-only">{service.name}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  )
}
