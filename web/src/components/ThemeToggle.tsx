import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useT, type MessageKey } from '../i18n'
import { useTheme, type ThemePreference } from '../lib/theme'

const options: { value: ThemePreference; icon: LucideIcon; label: MessageKey }[] = [
  { value: 'system', icon: Monitor, label: 'theme.system' },
  { value: 'light', icon: Sun, label: 'theme.light' },
  { value: 'dark', icon: Moon, label: 'theme.dark' },
]

/** System, light or dark; lives in the sidebar, so it is drawn for the dark sidebar in both schemes. */
export function ThemeToggle() {
  const { t } = useT()
  const { preference, setPreference } = useTheme()
  return (
    <div role="group" aria-label={t('theme.label')} className="flex gap-1 rounded-xl bg-ink-soft p-1">
      {options.map(({ value, icon: Icon, label }) => {
        const active = value === preference
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => setPreference(value)}
            className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              active ? 'bg-cobalt text-white' : 'text-faint hover:text-white'
            }`}
          >
            <Icon className="size-3.5" aria-hidden />
            {t(label)}
          </button>
        )
      })}
    </div>
  )
}
