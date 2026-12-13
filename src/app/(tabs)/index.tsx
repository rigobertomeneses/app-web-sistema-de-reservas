import { router } from 'expo-router'
import { FlatList, Pressable, RefreshControl, Text } from 'react-native'
import { useServices } from '../../api/queries'
import { Empty, ErrorState, Loading, colors, styles } from '../../components/ui'
import { formatMoney } from '../../lib/format'

export default function ServicesScreen() {
  const services = useServices()

  if (services.isPending) return <Loading />
  if (services.isError) return <ErrorState error={services.error} onRetry={() => services.refetch()} />

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { flexGrow: 1 }]}
      data={services.data}
      keyExtractor={(service) => String(service.id)}
      refreshControl={<RefreshControl refreshing={services.isRefetching} onRefresh={() => void services.refetch()} />}
      ListEmptyComponent={<Empty message="This business has no services to book yet." />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Choose a time for this service"
          onPress={() => router.push({ pathname: '/book/[serviceId]', params: { serviceId: String(item.id) } })}
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.muted}>
            {item.duration_minutes} min · {formatMoney(item.price_cents)}
          </Text>
          {item.description ? <Text style={[styles.muted, { color: colors.text }]}>{item.description}</Text> : null}
        </Pressable>
      )}
    />
  )
}
