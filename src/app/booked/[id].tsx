import { useLocalSearchParams, useRouter } from 'expo-router'
import { Linking, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useBooking } from '../../api/queries'
import type { Booking } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { BookingSummary } from '../../components/BookingSummary'
import { Button, ErrorState, Icon, Loading, T, useStyles } from '../../components/ui'
import { useT } from '../../i18n'
import { space } from '../../theme'
import { useColors } from '../../lib/theme'

/** Google Calendar's public "add event" link: no calendar permission needed in the app. */
function calendarUrl(booking: Booking, business: string) {
  const stamp = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${booking.service.name} · ${business}`,
    dates: `${stamp(booking.starts_at)}/${stamp(booking.ends_at)}`,
    details: booking.staff_member.name,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export default function BookedScreen() {
  const styles = useStyles()
  const c = useColors()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useT()
  const router = useRouter()
  const { business } = useSession()
  const booking = useBooking(Number(id))

  if (booking.isPending) return <Loading />
  if (booking.isError) return <ErrorState error={booking.error} onRetry={() => void booking.refetch()} />

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { flexGrow: 1 }]}>
        <View style={{ alignItems: 'center', marginTop: space.xxl, marginBottom: space.xl }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.lg }}>
            <Icon name="check" size={38} color={c.primary} />
          </View>
          <T variant="title" accessibilityRole="header" style={{ fontSize: 26 }}>
            {t('done.title')}
          </T>
          <T style={{ color: c.muted, textAlign: 'center', marginTop: space.sm, maxWidth: 300 }}>
            {t('done.subtitle', { business: business?.name ?? '' })}
          </T>
        </View>
        <BookingSummary
          booking={booking.data}
          timezone={business?.timezone ?? 'UTC'}
          footer={t('done.policy', { hours: business?.cancellation_cutoff_hours ?? 24 })}
        />
        <View style={{ flex: 1 }} />
        <View style={{ gap: space.md, marginTop: space.xl }}>
          <Button
            title={t('done.calendar')}
            icon="calendar"
            variant="outline"
            onPress={() => void Linking.openURL(calendarUrl(booking.data, business?.name ?? ''))}
          />
          <Button title={t('done.myBookings')} onPress={() => router.replace('/bookings')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
