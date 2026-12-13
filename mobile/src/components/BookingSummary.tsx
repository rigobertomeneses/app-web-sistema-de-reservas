import { View } from 'react-native'
import type { Booking } from '../api/types'
import { useT, type MessageKey } from '../i18n'
import { formatDay, formatMoney, formatTime } from '../lib/format'
import { space } from '../theme'
import { StatusBadge } from './StatusBadge'
import { Card, T } from './ui'
import { useColors } from '../lib/theme'

/** Service, status and the four facts of a booking in a two-column grid. */
export function BookingSummary({ booking, timezone, footer }: { booking: Booking; timezone: string; footer?: string }) {
  const c = useColors()
  const { t, locale } = useT()
  const cells: [MessageKey, string][] = [
    ['field.date', formatDay(booking.starts_at, timezone, locale)],
    ['field.time', `${formatTime(booking.starts_at, timezone)} – ${formatTime(booking.ends_at, timezone)}`],
    ['field.staff', booking.staff_member.name],
    ['field.price', formatMoney(booking.price_cents, locale)],
  ]
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.md }}>
        <T variant="subheading" style={{ flex: 1 }}>
          {booking.service.name}
        </T>
        <StatusBadge booking={booking} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: space.md }}>
        {cells.map(([label, value]) => (
          <View key={label} style={{ width: '50%', paddingVertical: space.sm }}>
            <T variant="small">{t(label)}</T>
            <T variant="label" style={{ fontSize: 16, marginTop: 2 }}>
              {value}
            </T>
          </View>
        ))}
      </View>
      {booking.notes ? (
        <View style={{ marginTop: space.sm }}>
          <T variant="small">{t('field.notes')}</T>
          <T>{booking.notes}</T>
        </View>
      ) : null}
      {footer ? (
        <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: c.border, marginTop: space.md, paddingTop: space.md }}>
          <T variant="small">{footer}</T>
        </View>
      ) : null}
    </Card>
  )
}
