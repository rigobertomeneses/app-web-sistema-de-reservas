import { Search, X } from 'lucide-react'
import { useId, useState } from 'react'
import { useCustomers } from '../../api/queries'
import type { User } from '../../api/types'
import { Avatar } from '../../components/ui'
import { useT } from '../../i18n'

/** Combobox over GET /customers: type a name or email, pick one; the choice shows as a chip that can be changed. */
export function CustomerPicker({
  value,
  onChange,
  error,
  id,
}: {
  value: User | null
  onChange: (customer: User | null) => void
  error?: boolean
  id?: string
}) {
  const { t } = useT()
  const listId = useId()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const customers = useCustomers(text.trim())

  if (value) {
    return (
      <div className="flex h-12 items-center gap-3 rounded-xl border border-line bg-surface px-3">
        <Avatar name={value.name} size="sm" />
        <span className="min-w-0 flex-1 truncate text-[15px]">
          <strong>{value.name}</strong> <span className="text-muted">· {value.email}</span>
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label={t('form.customerChange')}
          className="flex size-8 items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    )
  }

  const options = customers.data?.data ?? []

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-faint" aria-hidden />
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={error || undefined}
        value={text}
        placeholder={t('form.customerSearch')}
        onChange={(event) => {
          setText(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="h-12 w-full rounded-xl border border-line bg-surface pr-4 pl-11 text-[15px] placeholder:text-faint focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none aria-[invalid=true]:border-danger"
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-auto rounded-xl border border-line bg-surface py-1 shadow-lg"
        >
          {options.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">{customers.isPending ? t('state.loading') : t('form.customerNone')}</li>
          ) : (
            options.map((customer) => (
              <li
                key={customer.id}
                role="option"
                aria-selected={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(customer)
                  setText('')
                  setOpen(false)
                }}
                className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-canvas"
              >
                <Avatar name={customer.name} size="sm" />
                <span className="text-[15px]">
                  <strong>{customer.name}</strong> <span className="text-muted">· {customer.email}</span>
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
