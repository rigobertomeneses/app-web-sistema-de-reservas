import { router } from 'expo-router'
import { FlatList, Pressable, RefreshControl, Text } from 'react-native'
import { useMyBookings } from '../../api/queries'
import { StatusBadge } from '../../components/StatusBadge'
import { Button, Empty, ErrorState, Loading, styles } from '../../components/ui'
import { formatDateTime } from '../../lib/format'

export default function MyBookingsScreen() {
  const bookings = useMyBookings()

  if (bookings.isPending) return <Loading />
  if (bookings.isError) return <ErrorState error={bookings.error} onRetry={() => bookings.refetch()} />

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { flexGrow: 1 }]}
      data={bookings.data}
      keyExtractor={(booking) => String(booking.id)}
      refreshControl={<RefreshControl refreshing={bookings.isRefetching} onRefresh={() => void bookings.refetch()} />}
      ListEmptyComponent={
        <Empty message="You have no bookings yet." action={<Button title="See services" onPress={() => router.navigate('/')} />} />
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: String(item.id) } })}
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.cardTitle}>{item.service.name}</Text>
          <Text style={[styles.muted, { marginBottom: 8 }]}>
            {formatDateTime(item.starts_at)} · {item.staff_member.name}
          </Text>
          <StatusBadge booking={item} />
        </Pressable>
      )}
    />
  )
}
