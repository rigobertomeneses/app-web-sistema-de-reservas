import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useBooking, useCancelBooking } from '../../api/queries'
import { StatusBadge } from '../../components/StatusBadge'
import { Banner, Button, ErrorState, Loading, styles } from '../../components/ui'
import { errorMessage } from '../../lib/errors'
import { formatDateTime, formatMoney } from '../../lib/format'

export default function BookingScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id)
  const booking = useBooking(id)
  const cancel = useCancelBooking(id)
  // Taken once per visit: whether a booking already started does not need to tick while the screen is open.
  const [now] = useState(() => Date.now())

  if (booking.isPending) return <Loading />
  if (booking.isError) return <ErrorState error={booking.error} onRetry={() => booking.refetch()} />

  const b = booking.data
  const changeable = b.status !== 'cancelled' && new Date(b.starts_at).getTime() > now
  const rows: [string, string][] = [
    ['When', formatDateTime(b.starts_at)],
    ['With', b.staff_member.name],
    ['Price', formatMoney(b.price_cents)],
  ]
  if (b.cancelled_at) rows.push(['Cancelled', formatDateTime(b.cancelled_at)])

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{b.service.name}</Text>
      <View style={styles.card}>
        <StatusBadge booking={b} />
        {rows.map(([label, value]) => (
          <View key={label} style={{ marginTop: 12 }}>
            <Text style={{ color: '#64748b', fontSize: 13 }}>{label}</Text>
            <Text style={{ color: '#0f172a', fontSize: 16, marginTop: 2 }}>{value}</Text>
          </View>
        ))}
      </View>
      {cancel.isError ? <Banner>{errorMessage(cancel.error)}</Banner> : null}
      {changeable ? <Button title="Cancel booking" variant="danger" onPress={() => cancel.mutate()} loading={cancel.isPending} /> : null}
    </ScrollView>
  )
}
