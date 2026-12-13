import { act, screen } from '@testing-library/react-native'
import { StatusBadge } from '../components/StatusBadge'
import { localeChanged } from '../store/preferencesSlice'
import { renderWithStore } from '../test/utils'

describe('StatusBadge', () => {
  it('says when a cancellation was late, in Spanish by default', async () => {
    await renderWithStore(<StatusBadge booking={{ status: 'cancelled', cancelled_late: true }} />)
    expect(screen.getByText('Cancelación tardía')).toBeTruthy()
  })

  it('follows the language switch', async () => {
    const { store } = await renderWithStore(<StatusBadge booking={{ status: 'confirmed', cancelled_late: false }} />)
    expect(screen.getByText('Confirmada')).toBeTruthy()
    await act(async () => store.dispatch(localeChanged('en')))
    expect(screen.getByText('Confirmed')).toBeTruthy()
  })
})
