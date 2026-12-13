import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { i18n } from '../i18n'
import { theme } from '../lib/theme'

afterEach(() => {
  cleanup()
  localStorage.clear()
  // Back to the default language (Spanish) for the next test.
  i18n.reset()
  theme.reset()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
