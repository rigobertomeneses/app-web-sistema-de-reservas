import { useSyncExternalStore } from 'react'

export type ThemePreference = 'system' | 'light' | 'dark'
export type Scheme = 'light' | 'dark'

export const THEME_KEY = 'turnia-panel-theme'
const options: ThemePreference[] = ['system', 'light', 'dark']

function read(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    return options.includes(stored as ThemePreference) ? (stored as ThemePreference) : 'system'
  } catch {
    return 'system'
  }
}

const media = () => (typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null)

/** "system" follows the operating system; the other two force a scheme. */
export function resolveScheme(preference: ThemePreference, systemIsDark: boolean): Scheme {
  if (preference === 'system') return systemIsDark ? 'dark' : 'light'
  return preference
}

let current: ThemePreference = read()
const listeners = new Set<() => void>()

/** Mirrors the scheme on <html>: the `dark` class switches the color tokens in index.css. */
function apply() {
  const scheme = resolveScheme(current, media()?.matches ?? false)
  document.documentElement.classList.toggle('dark', scheme === 'dark')
  document.documentElement.style.colorScheme = scheme
}

/** Light, dark or the system's, kept in the browser like the language. */
export const theme = {
  get: () => current,
  set(preference: ThemePreference) {
    current = preference
    localStorage.setItem(THEME_KEY, preference)
    apply()
    listeners.forEach((listener) => listener())
  },
  /** Re-reads storage: tests clear it between cases. */
  reset() {
    current = read()
    apply()
    listeners.forEach((listener) => listener())
  },
  /** Applies the stored choice and follows system changes while "system" is chosen. */
  start() {
    apply()
    media()?.addEventListener?.('change', () => {
      if (current === 'system') apply()
    })
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

export function useTheme() {
  const preference = useSyncExternalStore(theme.subscribe, theme.get)
  return { preference, setPreference: (next: ThemePreference) => theme.set(next) }
}
