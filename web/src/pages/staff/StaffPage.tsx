import { useState, type FormEvent } from 'react'
import { useSave, useStaff } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { Alert, Button, Empty, ErrorState, Field, Input, Loading, PageHeader } from '../../components/ui'
import { errorMessage, fieldError } from '../../lib/errors'

/** Staff has a single field, so adding happens inline on the list instead of a separate page. */
export function StaffPage() {
  const staff = useStaff()
  const { isOwner } = useSession()
  const create = useSave<{ name: string }>('staff-members')
  const [name, setName] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    const ok = await create.mutateAsync({ name }).then(() => true).catch(() => false)
    if (ok) setName('')
  }

  return (
    <>
      <PageHeader title="Staff" />
      {isOwner && (
        <form onSubmit={submit} className="mb-6 flex max-w-lg items-end gap-3" noValidate>
          <div className="flex-1">
            <Field label="New staff member" error={fieldError(create.error, 'name')}>
              <Input name="name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          <Button type="submit" disabled={create.isPending}>
            Add
          </Button>
        </form>
      )}
      {create.isError && !fieldError(create.error, 'name') && <Alert>{errorMessage(create.error)}</Alert>}
      {staff.isPending ? (
        <Loading />
      ) : staff.isError ? (
        <ErrorState error={staff.error} onRetry={() => staff.refetch()} />
      ) : staff.data.data.length === 0 ? (
        <Empty message="No staff members yet." />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {staff.data.data.map((member) => (
            <li key={member.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <span className="font-medium text-slate-900">{member.name}</span>
              <span className="text-slate-500">{member.active ? 'active' : 'inactive'}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
