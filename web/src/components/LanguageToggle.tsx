import { useT, type Locale } from '../i18n'

const options: Locale[] = ['es', 'en']

export function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const { locale, setLocale, t } = useT()
  return (
    <div role="group" aria-label={t('login.language')} className="flex gap-1.5">
      {options.map((option) => {
        const active = option === locale
        const look = active
          ? dark
            ? 'bg-white text-night'
            : 'bg-ink text-canvas'
          : dark
            ? 'text-faint hover:text-white'
            : 'border border-line bg-surface text-muted hover:text-ink'
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(option)}
            className={`h-9 min-w-12 rounded-full px-3 text-sm font-bold uppercase ${look}`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
