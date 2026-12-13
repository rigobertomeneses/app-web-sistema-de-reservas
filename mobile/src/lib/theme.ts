import { useColorScheme } from 'react-native'
import { useAppSelector } from '../store/hooks'
import { palettes, type Palette, type Scheme } from '../theme'

export type ThemePreference = 'system' | 'light' | 'dark'

/** The scheme in use: the customer's choice, or the phone's when they chose "system". */
export function resolveScheme(preference: ThemePreference, system: string | null | undefined): Scheme {
  if (preference === 'system') return system === 'dark' ? 'dark' : 'light'
  return preference
}

export function useScheme(): Scheme {
  const preference = useAppSelector((state) => state.preferences.theme)
  return resolveScheme(preference, useColorScheme())
}

export function useColors(): Palette {
  return palettes[useScheme()]
}

/**
 * Turns a style factory into a hook. Each palette's StyleSheet is built once and reused, so switching themes costs
 * one object per scheme, not one per render.
 */
export function makeStyles<T>(factory: (c: Palette) => T): () => T {
  const built: Partial<Record<Scheme, T>> = {}
  return function useStyles() {
    const scheme = useScheme()
    built[scheme] ??= factory(palettes[scheme])
    return built[scheme]
  }
}
