import { useSearchParams } from 'react-router'
import { useAuditLog } from '../api/queries'
import type { AuditEntry, AuditType } from '../api/types'
import { useSession } from '../auth/useSession'
import { SearchBox } from '../components/SearchBox'
import { Avatar, Button, Empty, ErrorState, Loading, PageBody, PageHeader, Pills } from '../components/ui'
import { hasKey, useT, type Locale, type MessageKey } from '../i18n'
import { addDays, businessDate, businessToday, formatDay, formatDayTime, formatMoney, formatTime } from '../lib/format'

/** Owner only: who changed what, newest first, as a timeline. */
export function AuditLogPage() {
  const { t } = useT()
  const [params, setParams] = useSearchParams()
  const type = (params.get('type') ?? '') as AuditType | ''
  const page = Number(params.get('page') ?? 1)
  const log = useAuditLog(type, page)

  function set(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const meta = log.data?.meta

  return (
    <>
      <PageHeader eyebrow={t('audit.eyebrow')} title={t('audit.title')} actions={<SearchBox />} />
      <PageBody>
        <div className="mb-6">
          <Pills<AuditType | ''>
            label={t('audit.title')}
            value={type}
            onChange={(value) => set('type', value)}
            options={[
              { value: '', label: t('audit.all') },
              { value: 'booking', label: t('audit.bookings') },
              { value: 'service', label: t('audit.services') },
              { value: 'staff', label: t('audit.staff') },
            ]}
          />
        </div>
        {log.isPending ? (
          <Loading />
        ) : log.isError ? (
          <ErrorState error={log.error} onRetry={() => log.refetch()} />
        ) : log.data.data.length === 0 ? (
          <Empty message={t('audit.empty')} />
        ) : (
          <>
            <ol className="max-w-5xl">
              {log.data.data.map((entry, i) => (
                <AuditItem key={entry.id} entry={entry} last={i === log.data.data.length - 1} />
              ))}
            </ol>
            {meta && meta.last_page > 1 && (
              <div className="mt-6 flex max-w-5xl justify-end gap-3">
                <Button variant="secondary" disabled={page <= 1} onClick={() => set('page', String(page - 1))}>
                  {t('action.previous')}
                </Button>
                <Button variant="secondary" disabled={page >= meta.last_page} onClick={() => set('page', String(page + 1))}>
                  {t('action.next')}
                </Button>
              </div>
            )}
          </>
        )}
      </PageBody>
    </>
  )
}

function when(iso: string, timezone: string, locale: Locale, t: (key: MessageKey, p?: Record<string, string>) => string) {
  const day = businessDate(iso, timezone)
  const today = businessToday(timezone)
  const time = formatTime(iso, timezone)
  if (day === today) return time
  if (day === addDays(today, -1)) return t('audit.yesterday', { time })
  return formatDayTime(iso, timezone, locale)
}

/** The verb for an action: "confirmó la reserva", "cambió el servicio"… Unknown actions show as they come. */
function verb(entry: AuditEntry, t: (key: MessageKey) => string): string {
  if (entry.action === 'booking.cancelled' && entry.changes?.late) return t('audit.booking.cancelledLate')
  const key = `audit.${entry.action}`
  return hasKey(key) ? t(key) : entry.action
}

/** A short, readable line with what changed, when the action carries details. */
function detail(entry: AuditEntry, timezone: string, locale: Locale, t: (key: MessageKey, p?: Record<string, string>) => string) {
  const c = entry.changes ?? {}
  switch (entry.action) {
    case 'booking.created':
      return typeof c.starts_at === 'string' ? formatDayTime(c.starts_at, timezone, locale) : null
    case 'booking.confirmed':
      return t('audit.change.status', { from: t('status.pending').toLowerCase(), to: t('status.confirmed').toLowerCase() })
    case 'booking.cancelled':
      return c.late ? t('audit.change.late') : null
    case 'booking.rescheduled': {
      const before = (c.before as { starts_at?: string } | undefined)?.starts_at
      const after = (c.after as { starts_at?: string } | undefined)?.starts_at
      return before && after ? `${formatDay(before, timezone, locale)} ${formatTime(before, timezone)} → ${formatTime(after, timezone)}` : null
    }
    default: {
      const fields = Object.entries(c).filter(([key]) => key !== 'updated_at')
      if (fields.length === 0) return null
      return fields
        .map(([key, value]) => `${key}: ${key === 'price_cents' && typeof value === 'number' ? formatMoney(value, locale) : String(value)}`)
        .join(' · ')
    }
  }
}

function AuditItem({ entry, last }: { entry: AuditEntry; last: boolean }) {
  const { t, locale } = useT()
  const { timezone } = useSession()
  const who = entry.user?.name ?? t('audit.system')
  const extra = detail(entry, timezone, locale, t)

  return (
    <li className="grid grid-cols-[96px_44px_1fr] gap-4">
      <time dateTime={entry.created_at} className="pt-2.5 text-right text-sm whitespace-nowrap text-muted">
        {when(entry.created_at, timezone, locale, t)}
      </time>
      <div className="flex flex-col items-center">
        <Avatar name={who} />
        {!last && <span className="w-0.5 flex-1 bg-line" />}
      </div>
      <div className="mb-5 rounded-2xl border border-line bg-surface px-6 py-4">
        <p className="text-[16px]">
          <strong>{who}</strong> {verb(entry, t)}{' '}
          <strong>{entry.subject ?? `#${entry.auditable_id}`}</strong>
        </p>
        {extra && <p className="mt-2 inline-block rounded-lg bg-canvas px-3 py-1 font-mono text-[13px]">{extra}</p>}
      </div>
    </li>
  )
}
