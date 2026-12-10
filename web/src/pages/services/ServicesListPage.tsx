import { Link } from 'react-router'
import { useServices } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { ButtonLink, Empty, ErrorState, Loading, PageHeader } from '../../components/ui'
import { formatMoney } from '../../lib/format'

export function ServicesListPage() {
  const services = useServices()
  const { isOwner } = useSession()
  const add = isOwner ? <ButtonLink to="/services/new">New service</ButtonLink> : undefined

  return (
    <>
      <PageHeader title="Services" action={add} />
      {services.isPending ? (
        <Loading />
      ) : services.isError ? (
        <ErrorState error={services.error} onRetry={() => services.refetch()} />
      ) : services.data.data.length === 0 ? (
        <Empty message="No services yet." action={add} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.data.data.map((service) => (
            <li key={service.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-medium text-slate-900">{service.name}</h2>
                {!service.active && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs">inactive</span>}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {service.duration_minutes} min · {formatMoney(service.price_cents)}
              </p>
              {isOwner && (
                <Link to={`/services/${service.id}/edit`} className="mt-3 inline-block text-sm text-indigo-600 hover:underline">
                  Edit
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
