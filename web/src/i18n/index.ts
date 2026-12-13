import { useSyncExternalStore } from 'react'
import { en } from './en'
import { es, type MessageKey } from './es'

export type Locale = 'es' | 'en'
export type { MessageKey }

const KEY = 'turnia-panel-locale'
const dictionaries: Record<Locale, Record<MessageKey, string>> = { es, en }
/** BCP 47 tags for Intl: dates and money follow the chosen language, not the browser's. */
export const intlLocale: Record<Locale, string> = { es: 'es-MX', en: 'en-US' }

function read(): Locale {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

let current: Locale = read()
const listeners = new Set<() => void>()

/** Spanish by default, English as an option; the choice is kept in the browser and mirrored on <html lang>. */
export const i18n = {
  get: () => current,
  set(locale: Locale) {
    current = locale
    localStorage.setItem(KEY, locale)
    document.documentElement.lang = locale
    listeners.forEach((listener) => listener())
  },
  /** Re-reads storage: tests clear it between cases. */
  reset() {
    current = read()
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

/** For keys built at runtime (an audit action from the API): unknown ones fall back to the raw value. */
export const hasKey = (key: string): key is MessageKey => key in es

export function translate(locale: Locale, key: MessageKey, params: Record<string, string | number> = {}): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}

export function useT() {
  const locale = useSyncExternalStore(i18n.subscribe, i18n.get)
  return {
    locale,
    t: (key: MessageKey, params?: Record<string, string | number>) => translate(locale, key, params),
    setLocale: (next: Locale) => i18n.set(next),
  }
}
