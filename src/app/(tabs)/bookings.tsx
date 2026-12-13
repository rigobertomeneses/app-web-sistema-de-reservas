import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'
import { useMyBookings } from '../../api/queries'
import type { Booking } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { HeroHeader } from '../../components/HeroHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { Button, Card, Empty, ErrorState, Loading, Segmented, T, useStyles } from '../../components/ui'
import { useT } from '../../i18n'
import { splitBookings } from '../../lib/bookings'
import { dayBlock, formatTime } from '../../lib/format'
import { font, radius, space } from '../../theme'
import { useColors } from '../../lib/theme'

type Tab = 'upcoming' | 'past'

export default function BookingsScreen() {
  const styles = useStyles()
  const c = useColors()
  const { t } = useT()
  const router = useRouter()
  const bookings = useMyBookings()
  const { business } = useSession()
  const [tab, setTab] = useState<Tab>('upcoming')
  const { upcoming, past } = splitBookings(bookings.data ?? [])
  const list = tab === 'upcoming' ? upcoming : past

  return (
    <View style={styles.screen}>
      <HeroHeader eyebrow={business ? t('bookings.subtitle', { business: business.name }) : undefined} title={t('bookings.title')} />
      <View style={{ paddingHorizontal: space.xl, paddingTop: space.lg }}>
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'upcoming', label: t('bookings.upcoming', { count: upcoming.length }) },
            { value: 'past', label: t('bookings.past') },
          ]}
        />
      </View>
      {bookings.isPending ? (
        <Loading />
      ) : bookings.isError ? (
        <ErrorState error={bookings.error} onRetry={() => void bookings.refetch()} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={[styles.content, { gap: space.md, flexGrow: 1 }]}
          refreshControl={<RefreshControl refreshing={bookings.isRefetching} onRefresh={() => void bookings.refetch()} tintColor={c.primary} />}
          ListEmptyComponent={
            <Empty
              icon="calendar"
              message={t(tab === 'upcoming' ? 'bookings.noUpcoming' : 'bookings.noPast')}
              action={tab === 'upcoming' ? <Button title={t('bookings.explore')} variant="outline" onPress={() => router.navigate('/')} /> : null}
            />
          }
          renderItem={({ item, index }) => (
            <BookingRow booking={item} highlight={tab === 'upcoming' && index === 0} onPress={() => router.push(`/bookings/${item.id}`)} />
          )}
        />
      )}
    </View>
  )
}

function BookingRow({ booking, highlight, onPress }: { booking: Booking; highlight: boolean; onPress: () => void }) {
  const styles = useStyles()
  const c = useColors()
  const { locale } = useT()
  const { business } = useSession()
  const timezone = business?.timezone ?? 'UTC'
  const block = dayBlock(booking.starts_at, timezone, locale)
  const cancelled = booking.status === 'cancelled'
  const bg = highlight ? c.primary : cancelled ? c.sunken : c.primarySoft
  const fg = highlight ? c.onPrimary : cancelled ? c.faint : c.primary

  return (
    <Card onPress={onPress} accessibilityLabel={`${booking.service.name}, ${block.weekday} ${block.day} ${block.month}`} style={[styles.row, cancelled && { opacity: 0.75 }]}>
      <View style={{ width: 62, height: 66, borderRadius: radius.md, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <T style={{ color: fg, fontSize: 11, fontFamily: font.semibold }}>{block.month}</T>
        <T style={{ color: fg, fontSize: 24, fontFamily: font.extrabold, lineHeight: 28 }}>{block.day}</T>
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <T variant="subheading" style={cancelled && { textDecorationLine: 'line-through', color: c.muted }}>
          {booking.service.name}
        </T>
        <T variant="small">
          {block.weekday} · {formatTime(booking.starts_at, timezone)} · {booking.staff_member.name}
        </T>
        <StatusBadge booking={booking} />
      </View>
    </Card>
  )
}
