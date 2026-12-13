import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useT } from '../i18n'

/** Search in the header of every page: it opens Bookings filtered by customer, email or "#number". */
export function SearchBox() {
  const { t } = useT()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [text, setText] = useState(params.get('search') ?? '')

  function submit(event: FormEvent) {
    event.preventDefault()
    const value = text.trim()
    navigate(value ? `/bookings?search=${encodeURIComponent(value)}` : '/bookings')
  }

  return (
    <form role="search" onSubmit={submit} className="relative w-[300px] max-w-full">
      <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-faint" aria-hidden />
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t('search.placeholder')}
        aria-label={t('search.label')}
        className="h-12 w-full rounded-xl border border-line bg-canvas pr-4 pl-11 text-[15px] placeholder:text-faint focus:border-cobalt focus:bg-surface focus:outline-none"
      />
    </form>
  )
}
