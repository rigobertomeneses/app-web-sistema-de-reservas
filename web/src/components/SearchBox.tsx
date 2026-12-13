import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useT } from '../i18n'

/** Search in the header of every page: it opens Bookings filtered by customer, email or "#number". */
export function SearchBox({ onHero = false }: { onHero?: boolean }) {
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
      <Search className={`pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 ${onHero ? 'text-white/80' : 'text-faint'}`} aria-hidden />
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t('search.placeholder')}
        aria-label={t('search.label')}
        className={`h-12 w-full rounded-[14px] border pr-4 pl-11 text-[15px] focus:outline-none ${
          onHero
            ? 'border-white/25 bg-white/15 text-white placeholder:text-white/80 focus:border-white/60 focus:bg-white/20'
            : 'border-line bg-canvas placeholder:text-faint focus:border-primary focus:bg-surface'
        }`}
      />
    </form>
  )
}
