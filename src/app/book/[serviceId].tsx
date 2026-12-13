import { router, useLocalSearchParams } from 'expo-router'
import { useMemo, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useCreateBooking, useServices, useStaff } from '../../api/queries'
import { Banner, Button, Chip, ErrorState, Loading, styles } from '../../components/ui'
import { errorMessage } from '../../lib/errors'
import { formatDay, formatMoney, nextDays, slots, toInstant } from '../../lib/format'

export default function BookScreen() {
  const serviceId = Number(useLocalSearchParams<{ serviceId: string }>().serviceId)
  const services = useServices()
  const staff = useStaff()
  const create = useCreateBooking()
  const days = useMemo(() => nextDays(7), [])
  const [staffId, setStaffId] = useState<number | null>(null)
  const [day, setDay] = useState(0)
  const [time, setTime] = useState<string | null>(null)

  if (services.isPending || staff.isPending) return <Loading />
  if (services.isError || staff.isError) return <ErrorState error={services.error ?? staff.error} />

  const service = services.data.find((s) => s.id === serviceId)
  if (!service) return <ErrorState error={new Error('This service is no longer available.')} />

  async function book() {
    if (staffId === null || time === null) return
    const booking = await create
      .mutateAsync({ service_id: serviceId, staff_member_id: staffId, starts_at: toInstant(days[day], time) })
      .catch(() => null)
    if (booking) router.replace({ pathname: '/bookings/[id]', params: { id: String(booking.id) } })
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{service.name}</Text>
      <Text style={styles.muted}>
        {service.duration_minutes} min · {formatMoney(service.price_cents)}
      </Text>

      <Text style={styles.section}>With</Text>
      <View style={styles.row}>
        {staff.data.map((member) => (
          <Chip key={member.id} label={member.name} selected={staffId === member.id} onPress={() => setStaffId(member.id)} />
        ))}
      </View>

      <Text style={styles.section}>Day</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {days.map((date, index) => (
          <Chip key={date.toISOString()} label={formatDay(date)} selected={day === index} onPress={() => setDay(index)} />
        ))}
      </ScrollView>

      <Text style={styles.section}>Time</Text>
      <View style={styles.row}>
        {slots().map((slot) => (
          <Chip key={slot} label={slot} selected={time === slot} onPress={() => setTime(slot)} />
        ))}
      </View>

      <View style={{ marginTop: 24 }}>
        {create.isError ? <Banner>{errorMessage(create.error)}</Banner> : null}
        <Button title="Book" onPress={book} loading={create.isPending} disabled={staffId === null || time === null} />
      </View>
    </ScrollView>
  )
}
