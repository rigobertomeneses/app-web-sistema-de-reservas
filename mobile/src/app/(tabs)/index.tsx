import { useRouter } from 'expo-router'
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'
import { useMyBookings, useServices } from '../../api/queries'
import type { Booking, Service } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { HeroHeader } from '../../components/HeroHeader'
import { Avatar, Card, Empty, ErrorState, Icon, Loading, T, useStyles, type IconName } from '../../components/ui'
import { useT } from '../../i18n'
import { splitBookings } from '../../lib/bookings'
import { dayBlock, formatMoney, formatTime, initials, serviceIcon } from '../../lib/format'
import { font, radius, space } from '../../theme'
import { makeStyles, useColors } from '../../lib/theme'

export default function HomeScreen() {
  const styles = useStyles()
  const c = useColors()
  const { t } = useT()
  const router = useRouter()
  const { user, business } = useSession()
  const services = useServices()
  const bookings = useMyBookings()
  const next = bookings.data ? splitBookings(bookings.data).upcoming[0] : undefined
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: space.xxl }}
        refreshControl={
          <RefreshControl
            refreshing={services.isRefetching}
            onRefresh={() => {
              void services.refetch()
              void bookings.refetch()
            }}
            tintColor={c.white}
            progressBackgroundColor={c.primary}
          />
        }
      >
        <HeroHeader
          eyebrow={business ? t('home.open', { business: business.name, time: '18:00' }) : undefined}
          title={t('home.hello', { name: firstName })}
          overlap={next ? 56 : 0}
          right={
            <Pressable accessibilityRole="button" accessibilityLabel={t('tabs.profile')} onPress={() => router.navigate('/profile')}>
              <View style={{ borderRadius: 30, borderWidth: 2, borderColor: 'rgba(255,255,255,0.55)' }}>
                <Avatar label={initials(user?.name ?? '')} size={50} />
              </View>
            </Pressable>
          }
        />

        <View style={{ paddingHorizontal: space.xl }}>
        {next && business ? <NextVisit booking={next} timezone={business.timezone} onPress={() => router.push(`/bookings/${next.id}`)} /> : null}

        <View style={[styles.row, { justifyContent: 'space-between', marginTop: space.xl, marginBottom: space.md }]}>
          <T variant="subheading">{t('home.services')}</T>
          {services.data ? <T variant="small">{t('home.available', { count: services.data.length })}</T> : null}
        </View>

        {services.isPending ? (
          <Loading />
        ) : services.isError ? (
          <ErrorState error={services.error} onRetry={() => void services.refetch()} />
        ) : services.data.length === 0 ? (
          <Empty icon="inbox" message={t('home.noServices')} />
        ) : (
          <View style={{ gap: space.md }}>
            {services.data.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                icon={serviceIcon(service.name)}
                warm={index % 2 === 1}
                onPress={() => router.push(`/book/${service.id}`)}
              />
            ))}
          </View>
        )}
        </View>
      </ScrollView>
    </View>
  )
}

function NextVisit({ booking, timezone, onPress }: { booking: Booking; timezone: string; onPress: () => void }) {
  const local = useLocal()
  const c = useColors()
  const { t, locale } = useT()
  const block = dayBlock(booking.starts_at, timezone, locale)
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [local.next, { opacity: pressed ? 0.92 : 1 }]}
    >
      <View style={local.block}>
        <T style={local.blockMonth}>{block.month}</T>
        <T style={local.blockDay}>{block.day}</T>
        <T variant="small">{block.weekday}</T>
      </View>
      <View style={{ flex: 1 }}>
        <T variant="overline" style={{ color: c.accentText }}>
          {t('home.next')}
        </T>
        <T variant="subheading" style={{ marginTop: 2 }} numberOfLines={1}>
          {booking.service.name}
        </T>
        <T variant="small" style={{ marginTop: 2 }} numberOfLines={1}>
          {formatTime(booking.starts_at, timezone)} · {t('home.with', { name: booking.staff_member.name })}
        </T>
      </View>
      <Icon name="chevron-right" size={20} color={c.faint} />
    </Pressable>
  )
}

const useLocal = makeStyles((c) =>
  StyleSheet.create({
  next: {
    marginTop: -56,
    backgroundColor: c.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    elevation: 8,
    shadowColor: c.primary,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  block: { width: 60, borderRadius: radius.md, backgroundColor: c.accentSoft, alignItems: 'center', paddingVertical: space.sm },
  blockMonth: { fontSize: 11, fontFamily: font.extrabold, color: c.accentText },
  blockDay: { fontSize: 22, lineHeight: 26, fontFamily: font.extrabold },
}),
)

function ServiceCard({ service, icon, warm, onPress }: { service: Service; icon: IconName; warm: boolean; onPress: () => void }) {
  const styles = useStyles()
  const c = useColors()
  const { locale } = useT()
  return (
    <Card onPress={onPress} accessibilityLabel={service.name} style={[styles.row, { alignItems: 'flex-start' }]}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radius.md,
          backgroundColor: warm ? c.accentSoft : c.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={22} color={warm ? c.accentText : c.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <T variant="subheading">{service.name}</T>
        {service.description ? (
          <T variant="small" numberOfLines={2} style={{ marginTop: 2 }}>
            {service.description}
          </T>
        ) : null}
        <T variant="label" style={{ color: c.primary, marginTop: space.sm }}>
          {service.duration_minutes} min · {formatMoney(service.price_cents, locale)}
        </T>
      </View>
      <View style={{ alignSelf: 'center' }}>
        <Icon name="chevron-right" size={20} color={c.faint} />
      </View>
    </Card>
  )
}
