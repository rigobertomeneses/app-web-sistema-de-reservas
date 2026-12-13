import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useSave, useStaff } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { Alert, Avatar, Button, Card, Empty, ErrorState, Field, Input, Loading, PageBody, PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { errorMessage, fieldError } from '../../lib/errors'

/** Staff has a single field, so adding happens inline on the list instead of a separate page. */
export function StaffPage() {
  const staff = useStaff()
  const { isOwner } = useSession()
  const { t, locale } = useT()
  const create = useSave<{ name: string }>('staff-members')
  const [name, setName] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    const ok = await create.mutateAsync({ name }).then(() => true).catch(() => false)
    if (ok) setName('')
  }

  return (
    <>
      <PageHeader eyebrow={t('staff.eyebrow')} title={t('staff.title')} />
      <PageBody>
        <div className="max-w-3xl space-y-5">
          {isOwner && (
            <Card className="p-6">
              <form onSubmit={submit} className="flex items-end gap-3" noValidate>
                <div className="flex-1">
                  <Field label={t('staff.new')} error={fieldError(create.error, 'name')}>
                    <Input name="name" value={name} onChange={(e) => setName(e.target.value)} />
                  </Field>
                </div>
                <Button type="submit" icon={Plus} loading={create.isPending}>
                  {t('action.add')}
                </Button>
              </form>
            </Card>
          )}
          {create.isError && !fieldError(create.error, 'name') && <Alert>{errorMessage(create.error, locale)}</Alert>}
          {staff.isPending ? (
            <Loading />
          ) : staff.isError ? (
            <ErrorState error={staff.error} onRetry={() => staff.refetch()} />
          ) : staff.data.data.length === 0 ? (
            <Empty message={t('staff.empty')} />
          ) : (
            <Card>
              <ul className="divide-y divide-line">
                {staff.data.data.map((member) => (
                  <li key={member.id} className="flex items-center gap-4 px-6 py-4">
                    <Avatar name={member.name} />
                    <span className="flex-1 font-bold">{member.name}</span>
                    <span
                      className={`rounded-full px-3 py-1 text-[13px] font-bold ${
                        member.active ? 'bg-ok-soft text-ok' : 'bg-canvas text-muted'
                      }`}
                    >
                      {member.active ? t('staff.active') : t('staff.inactive')}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </PageBody>
    </>
  )
}
