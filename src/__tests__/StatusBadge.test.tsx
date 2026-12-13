import { render, screen } from '@testing-library/react-native'
import { StatusBadge } from '../components/StatusBadge'

describe('StatusBadge', () => {
  it('says when a cancellation was late', () => {
    render(<StatusBadge booking={{ status: 'cancelled', cancelled_late: true }} />)
    expect(screen.getByText('cancelled late')).toBeTruthy()
  })

  it('shows the plain status otherwise', () => {
    render(<StatusBadge booking={{ status: 'confirmed', cancelled_late: false }} />)
    expect(screen.getByText('confirmed')).toBeTruthy()
  })
})
