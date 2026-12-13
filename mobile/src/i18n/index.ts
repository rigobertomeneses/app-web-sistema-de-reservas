import { localeChanged } from '../store/preferencesSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { en } from './en'
import { es, type MessageKey } from './es'

export type Locale = 'es' | 'en'
export type { MessageKey }

const dictionaries: Record<Locale, Record<MessageKey, string>> = { es, en }
/** BCP 47 tags for Intl: dates and money follow the chosen language, not the device's. */
export const intlLocale: Record<Locale, string> = { es: 'es-MX', en: 'en-US' }

/**
 * A small typed i18n: Spanish by default, English as an option. The language lives in Redux (preferences slice) and
 * is persisted to AsyncStorage with the rest of the preferences. `{name}` placeholders are replaced from `params`.
 */
export function translate(locale: Locale, key: MessageKey, params: Record<string, string | number> = {}): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}

/** Current language plus a bound `t`; components re-render when the language changes. */
export function useT() {
  const locale = useAppSelector((state) => state.preferences.locale)
  const dispatch = useAppDispatch()
  return {
    locale,
    t: (key: MessageKey, params?: Record<string, string | number>) => translate(locale, key, params),
    setLocale: (next: Locale) => dispatch(localeChanged(next)),
  }
}
