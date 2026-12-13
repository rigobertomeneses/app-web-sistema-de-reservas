import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { i18n } from '../i18n'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('names each state in Spanish and tells late cancellations apart', () => {
    render(
      <>
        <StatusBadge booking={{ status: 'pending', cancelled_late: false }} />
        <StatusBadge booking={{ status: 'cancelled', cancelled_late: true }} />
      </>,
    )
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
    expect(screen.getByText('Cancelación tardía')).toBeInTheDocument()
  })

  it('follows the language switch', () => {
    render(<StatusBadge booking={{ status: 'confirmed', cancelled_late: false }} />)
    act(() => i18n.set('en'))
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
  })
})
