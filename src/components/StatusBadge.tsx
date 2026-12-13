import { Text, View } from 'react-native'
import type { Booking } from '../api/types'

const palette: Record<Booking['status'], { bg: string; fg: string }> = {
  pending: { bg: '#fef3c7', fg: '#92400e' },
  confirmed: { bg: '#d1fae5', fg: '#065f46' },
  cancelled: { bg: '#e2e8f0', fg: '#334155' },
}

export function StatusBadge({ booking }: { booking: Pick<Booking, 'status' | 'cancelled_late'> }) {
  const { bg, fg } = palette[booking.status]
  const label = booking.status === 'cancelled' && booking.cancelled_late ? 'cancelled late' : booking.status
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '600', textTransform: 'capitalize' }}>{label}</Text>
    </View>
  )
}
