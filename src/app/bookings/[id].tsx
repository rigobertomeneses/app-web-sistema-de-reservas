import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useBooking, useCancelBooking } from '../../api/queries'
import { useSession } from '../../auth/useSession'
import { BookingSummary } from '../../components/BookingSummary'
import { Banner, Button, ErrorState, Icon, Loading, ScreenHeader, Sheet, T, useStyles } from '../../components/ui'
import { useT } from '../../i18n'
import { isLateCancellation } from '../../lib/bookings'
import { errorMessage } from '../../lib/errors'
import { font, radius, space } from '../../theme'
import { useColors } from '../../lib/theme'

export default function BookingDetailScreen() {
  const styles = useStyles()
  const c = useColors()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t, locale } = useT()
  const router = useRouter()
  const { business } = useSession()
  const booking = useBooking(Number(id))
  const cancel = useCancelBooking(Number(id))
  const [asking, setAsking] = useState(false)
  const [now] = useState(() => Date.now())

  if (booking.isPending) return <Loading />
  if (booking.isError) return <ErrorState error={booking.error} onRetry={() => void booking.refetch()} />

  const data = booking.data
  const cutoff = business?.cancellation_cutoff_hours ?? 24
  const changeable = data.status !== 'cancelled' && Date.parse(data.starts_at) > now
  const late = isLateCancellation(data.starts_at, cutoff, now)

  async function confirmCancel() {
    const done = await cancel.mutateAsync().catch(() => null)
    if (done) setAsking(false)
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={t('detail.title')} onBack={() => router.back()} />
        <BookingSummary booking={data} timezone={business?.timezone ?? 'UTC'} />
        <View style={{ marginTop: space.xl }}>
          {changeable ? (
            <Button title={t('detail.cancel')} variant="dangerOutline" icon="x-circle" onPress={() => setAsking(true)} />
          ) : data.status !== 'cancelled' ? (
            <Banner tone="info">{t('detail.notChangeable')}</Banner>
          ) : null}
        </View>
      </ScrollView>

      <Sheet visible={asking} onClose={() => setAsking(false)}>
        <View style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="alert-circle" size={26} color={c.danger} />
        </View>
        <T variant="heading" style={{ marginTop: space.lg }}>
          {t('cancel.title')}
        </T>
        <T style={{ color: c.muted, marginTop: space.sm, marginBottom: space.xl, fontFamily: font.regular }}>
          {late ? t('cancel.late', { hours: cutoff }) : t('cancel.free')}
        </T>
        {cancel.isError ? <Banner>{errorMessage(cancel.error, locale)}</Banner> : null}
        <View style={{ gap: space.md }}>
          <Button title={t('cancel.yes')} variant="danger" onPress={confirmCancel} loading={cancel.isPending} />
          <Button title={t('cancel.keep')} variant="outline" onPress={() => setAsking(false)} />
        </View>
      </Sheet>
    </SafeAreaView>
  )
}
