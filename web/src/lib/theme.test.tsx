import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ThemeToggle } from '../components/ThemeToggle'
import { THEME_KEY, resolveScheme, theme } from './theme'

describe('resolveScheme', () => {
  it('follows the system only when "system" is chosen', () => {
    expect(resolveScheme('system', true)).toBe('dark')
    expect(resolveScheme('system', false)).toBe('light')
    expect(resolveScheme('light', true)).toBe('light')
    expect(resolveScheme('dark', false)).toBe('dark')
  })
})

describe('theme', () => {
  it('starts on "system" and ignores unknown stored values', () => {
    localStorage.setItem(THEME_KEY, 'sepia')
    theme.reset()
    expect(theme.get()).toBe('system')
  })

  it('puts the dark class on <html> and keeps the choice', () => {
    theme.set('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')

    theme.set('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})

describe('ThemeToggle', () => {
  it('offers system, light and dark in Spanish and marks the chosen one', async () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('group', { name: 'Apariencia' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sistema' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Oscuro' }))

    expect(screen.getByRole('button', { name: 'Oscuro' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
