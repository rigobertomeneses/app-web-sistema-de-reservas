import { Text, View } from 'react-native'
import type { Booking } from '../api/types'
import { useT, type MessageKey } from '../i18n'
import { useColors } from '../lib/theme'
import { font, type Palette } from '../theme'

type Kind = 'pending' | 'confirmed' | 'cancelled' | 'cancelledLate'

const tones = (c: Palette): Record<Kind, { bg: string; fg: string }> => ({
  pending: { bg: c.accentSoft, fg: c.accentText },
  confirmed: { bg: c.primarySoft, fg: c.primary },
  cancelled: { bg: c.sunken, fg: c.muted },
  cancelledLate: { bg: c.dangerSoft, fg: c.danger },
})

export function statusKind(booking: Pick<Booking, 'status' | 'cancelled_late'>): Kind {
  return booking.status === 'cancelled' && booking.cancelled_late ? 'cancelledLate' : booking.status
}

/** Colour plus a word, never colour alone. */
export function StatusBadge({ booking }: { booking: Pick<Booking, 'status' | 'cancelled_late'> }) {
  const { t } = useT()
  const kind = statusKind(booking)
  const { bg, fg } = tones(useColors())[kind]
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
      <Text style={{ color: fg, fontSize: 12, fontFamily: font.semibold }}>{t(`status.${kind}` as MessageKey)}</Text>
    </View>
  )
}
