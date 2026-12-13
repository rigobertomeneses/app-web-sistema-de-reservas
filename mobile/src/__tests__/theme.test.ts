import { resolveScheme } from '../lib/theme'
import { makeStore } from '../store'
import { themeChanged } from '../store/preferencesSlice'
import { palettes } from '../theme'

describe('light and dark themes', () => {
  it('follows the phone when the customer chose "system"', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark')
    expect(resolveScheme('system', 'light')).toBe('light')
    expect(resolveScheme('system', null)).toBe('light')
  })

  it('an explicit choice wins over the phone', () => {
    expect(resolveScheme('light', 'dark')).toBe('light')
    expect(resolveScheme('dark', 'light')).toBe('dark')
  })

  it('both palettes define the same colors', () => {
    expect(Object.keys(palettes.dark).sort()).toEqual(Object.keys(palettes.light).sort())
  })

  it('the choice lives in the preferences slice, which is persisted', () => {
    const store = makeStore()
    expect(store.getState().preferences.theme).toBe('system')
    store.dispatch(themeChanged('dark'))
    expect(store.getState().preferences.theme).toBe('dark')
  })
})
