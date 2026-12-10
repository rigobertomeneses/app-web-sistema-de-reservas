import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import type { Paginated, User } from '../api/types'
import { Empty, ErrorState, Loading, PageHeader } from '../components/ui'
import { formatDateTime } from '../lib/format'

interface AuditEntry {
  id: number
  action: string
  auditable_type: string
  auditable_id: number
  user: User | null
  created_at: string
}

export function AuditLogPage() {
  const log = useQuery({ queryKey: ['audit'], queryFn: () => api<Paginated<AuditEntry>>('GET', 'audit-logs') })

  return (
    <>
      <PageHeader title="Audit log" />
      {log.isPending ? (
        <Loading />
      ) : log.isError ? (
        <ErrorState error={log.error} onRetry={() => log.refetch()} />
      ) : log.data.data.length === 0 ? (
        <Empty message="Nothing recorded yet." />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-sm">
          {log.data.data.map((entry) => (
            <li key={entry.id} className="flex flex-wrap justify-between gap-2 px-5 py-3">
              <span>
                <span className="font-medium text-slate-900">{entry.action}</span>{' '}
                <span className="text-slate-500">
                  {entry.auditable_type} #{entry.auditable_id}
                </span>
              </span>
              <span className="text-slate-500">
                {entry.user?.name ?? 'system'} · {formatDateTime(entry.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
