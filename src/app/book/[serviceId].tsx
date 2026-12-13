import { Redirect, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ApiError } from '../../api/client'
import { useAvailability, useCreateBooking, useServices, useStaff } from '../../api/queries'
import type { Availability, StaffMember } from '../../api/types'
import { usePermissions } from '../../auth/PermissionsContext'
import { useSession } from '../../auth/useSession'
import { CalendarSheet } from '../../components/CalendarSheet'
import { HeroHeader } from '../../components/HeroHeader'
import { Avatar, Banner, Button, ErrorState, Icon, Loading, T, useStyles } from '../../components/ui'
import { useT } from '../../i18n'
import { errorMessage } from '../../lib/errors'
import {
  formatDay,
  formatMoney,
  formatMonth,
  initials,
  nextDays,
  overlapsAny,
  slots,
  zonedInstant,
} from '../../lib/format'
import { font, radius, space } from '../../theme'
import { makeStyles, useColors } from '../../lib/theme'

const ANY = 'any' as const
type StaffChoice = number | typeof ANY

/**
 * Busy staff for a slot, from the availability hint. With "anyone" the slot is free while at least one person is;
 * the booking then goes to the first free one. The API still has the last word (409 slot_unavailable).
 */
function freeStaff(availability: Availability | undefined, instant: string, minutes: number, choice: StaffChoice) {
  if (!availability) return []
  return availability.staff
    .filter((s) => choice === ANY || s.staff_member_id === choice)
    .filter((s) => !overlapsAny(instant, minutes, s.busy))
    .map((s) => s.staff_member_id)
}

export default function BookScreen() {
  const styles = useStyles()
  const local = useLocal()
  const c = useColors()
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>()
  const { t, locale } = useT()
  const router = useRouter()
  const { business } = useSession()
  const timezone = business?.timezone ?? 'UTC'
  const services = useServices()
  const staff = useStaff()
  const create = useCreateBooking()

  const { can } = usePermissions()
  const insets = useSafeAreaInsets()
  // Fixed while the screen is open, so the selected day does not move under the customer at midnight.
  const [days] = useState(() => nextDays(5, timezone))
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [choice, setChoice] = useState<StaffChoice>(ANY)
  const [day, setDay] = useState(days[0])
  const [time, setTime] = useState<string | null>(null)
  const availability = useAvailability(day)

  const service = services.data?.find((s) => String(s.id) === serviceId)
  const minutes = service?.duration_minutes ?? 30
  const daySlots = slots(9, 18).filter((slot) => toMinutes(slot) + minutes <= 18 * 60)

  if (!can('bookings.create')) return <Redirect href="/" />
  if (services.isPending || staff.isPending) return <Loading />
  if (services.isError || staff.isError) return <ErrorState error={services.error ?? staff.error} onRetry={() => void services.refetch()} />
  if (!service) return <ErrorState error={new ApiError(404, 'not_found', '')} />

  const isFree = (slot: string) => freeStaff(availability.data, zonedInstant(day, slot, timezone), minutes, choice).length > 0
  const chosenFree = time ? freeStaff(availability.data, zonedInstant(day, time, timezone), minutes, choice) : []
  const assigned = staff.data.find((m) => m.id === (choice === ANY ? chosenFree[0] : choice))

  async function confirm() {
    if (!time || !assigned || !service) return
    const booking = await create
      .mutateAsync({ service_id: service.id, staff_member_id: assigned.id, starts_at: zonedInstant(day, time, timezone) })
      .catch((error: unknown) => {
        // Someone took it in the meantime: refresh the hint so the slot shows as taken.
        if (error instanceof ApiError && error.code === 'slot_unavailable') void availability.refetch()
        return null
      })
    if (booking) router.replace(`/booked/${booking.id}`)
  }

  const pickDay = (next: string) => {
    setDay(next)
    setTime(null)
    create.reset()
  }

  const morning = daySlots.filter((slot) => toMinutes(slot) < 12 * 60)
  const afternoon = daySlots.filter((slot) => toMinutes(slot) >= 12 * 60)
  const noneFree = availability.isSuccess && !daySlots.some(isFree)

  return (
    <View style={styles.screen}>
      <HeroHeader
        eyebrow={`${service.duration_minutes} min · ${formatMoney(service.price_cents, locale)}`}
        title={service.name}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: space.xl }]}>
        <T variant="label" style={{ marginBottom: space.md }}>
          {t('book.staff')}
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.lg }}>
          {staff.data.map((member) => (
            <StaffOption key={member.id} member={member} selected={choice === member.id} onPress={() => { setChoice(member.id); setTime(null) }} />
          ))}
          <StaffOption selected={choice === ANY} onPress={() => { setChoice(ANY); setTime(null) }} label={t('book.anyone')} />
        </ScrollView>

        <View style={[styles.row, { justifyContent: 'space-between', marginTop: space.xl, marginBottom: space.md }]}>
          <T variant="label">{t('book.date')}</T>
          <T variant="label" style={{ color: c.primary }}>
            {formatMonth(day, timezone, locale)}
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          {days.map((d) => (
            <DayChip key={d} day={d} selected={d === day} onPress={() => pickDay(d)} />
          ))}
          {days.includes(day) ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('calendar.title')}
              onPress={() => setCalendarOpen(true)}
              style={[local.dayChip, local.moreChip]}
            >
              <Icon name="calendar" size={18} color={c.accentText} />
              <Text style={[local.dayWeek, { color: c.accentText, fontFamily: font.bold }]}>{t('book.moreDates')}</Text>
            </Pressable>
          ) : (
            <DayChip day={day} selected onPress={() => setCalendarOpen(true)} />
          )}
        </View>
        <CalendarSheet
          visible={calendarOpen}
          from={days[0]}
          value={day}
          businessName={business?.name ?? ''}
          onClose={() => setCalendarOpen(false)}
          onPick={(picked) => {
            setCalendarOpen(false)
            pickDay(picked)
          }}
        />

        <T variant="label" style={{ marginTop: space.xl, marginBottom: space.md }}>
          {t('book.time')} <T variant="small">· {t('book.morning')}</T>
        </T>
        {availability.isPending ? (
          <Loading />
        ) : availability.isError ? (
          <ErrorState error={availability.error} onRetry={() => void availability.refetch()} />
        ) : noneFree ? (
          <Banner tone="info">{t('book.noSlots')}</Banner>
        ) : (
          <>
            <SlotGrid slots={morning} selected={time} isFree={isFree} onPick={setTime} />
            <T variant="label" style={{ marginTop: space.lg, marginBottom: space.md }}>
              {t('book.afternoon')}
            </T>
            <SlotGrid slots={afternoon} selected={time} isFree={isFree} onPick={setTime} />
          </>
        )}
      </ScrollView>

      <View style={[local.footer, { paddingBottom: insets.bottom + space.lg }]}>
        {create.isError ? <Banner>{errorMessage(create.error, locale)}</Banner> : null}
        <View style={[styles.row, { justifyContent: 'space-between', marginBottom: space.md }]}>
          <T style={{ color: c.muted, flex: 1 }} numberOfLines={1}>
            {time && assigned ? `${formatDay(`${day}T12:00:00Z`, 'UTC', locale)} · ${time} · ${assigned.name}` : t('book.pick')}
          </T>
          <T variant="subheading">{formatMoney(service.price_cents, locale)}</T>
        </View>
        <Button title={t('book.confirm')} onPress={confirm} loading={create.isPending} disabled={!time || !assigned} />
      </View>
    </View>
  )
}

function DayChip({ day, selected, onPress }: { day: string; selected: boolean; onPress: () => void }) {
  const local = useLocal()
  const c = useColors()
  const { locale } = useT()
  const label = formatDay(`${day}T12:00:00Z`, 'UTC', locale)
  const [weekday, number] = label.split(' ')
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[local.dayChip, selected && { backgroundColor: c.primary, borderColor: c.primary }]}
    >
      <Text style={[local.dayWeek, selected && { color: c.onPrimary, opacity: 0.75 }]}>{weekday}</Text>
      <Text style={[local.dayNumber, selected && { color: c.onPrimary }]}>{number}</Text>
    </Pressable>
  )
}

function toMinutes(slot: string) {
  const [h, m] = slot.split(':').map(Number)
  return h * 60 + m
}

function StaffOption({ member, label, selected, onPress }: { member?: StaffMember; label?: string; selected: boolean; onPress: () => void }) {
  const c = useColors()
  const name = member?.name ?? label ?? ''
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} accessibilityLabel={name} onPress={onPress} style={{ alignItems: 'center', width: 84 }}>
      <View style={{ padding: 3, borderRadius: 40, borderWidth: 2.5, borderColor: selected ? c.accent : 'transparent' }}>
        {member ? (
          <Avatar label={initials(member.name)} size={58} tone={selected ? 'primary' : 'soft'} />
        ) : (
          <View style={{ width: 58, height: 58, borderRadius: 29, borderWidth: 1.5, borderStyle: 'dashed', borderColor: selected ? c.primary : c.faint, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? c.primarySoft : 'transparent' }}>
            <Icon name="shuffle" size={22} color={c.primary} />
          </View>
        )}
      </View>
      <Text numberOfLines={1} style={{ marginTop: 6, fontSize: 13, fontFamily: selected ? font.bold : font.regular, color: selected ? c.ink : c.muted }}>
        {name}
      </Text>
    </Pressable>
  )
}

function SlotGrid({ slots: list, selected, isFree, onPick }: { slots: string[]; selected: string | null; isFree: (slot: string) => boolean; onPick: (slot: string) => void }) {
  const local = useLocal()
  const c = useColors()
  const { t } = useT()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
      {list.map((slot) => {
        const free = isFree(slot)
        const isSelected = slot === selected
        return (
          <Pressable
            key={slot}
            accessibilityRole="button"
            accessibilityLabel={free ? slot : t('book.busy', { time: slot })}
            accessibilityState={{ selected: isSelected, disabled: !free }}
            disabled={!free}
            onPress={() => onPick(slot)}
            style={[
              local.slot,
              !free && { backgroundColor: c.sunken, borderColor: c.sunken },
              isSelected && { backgroundColor: c.primary, borderColor: c.primary },
            ]}
          >
            <Text
              style={[
                local.slotText,
                !free && { color: c.faint, textDecorationLine: 'line-through' },
                isSelected && { color: c.onPrimary },
              ]}
            >
              {slot}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const useLocal = makeStyles((c) =>
  StyleSheet.create({
  dayChip: {
    flex: 1,
    minHeight: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreChip: { backgroundColor: c.accentSoft, borderColor: c.accentSoft, gap: 2 },
  dayWeek: { fontFamily: font.medium, fontSize: 12, color: c.muted },
  dayNumber: { fontFamily: font.bold, fontSize: 19, color: c.ink },
  slot: {
    width: '23%',
    minHeight: 46,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotText: { fontFamily: font.semibold, fontSize: 15, color: c.ink },
  footer: {
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: c.border,
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.lg,
  },
}),
)
