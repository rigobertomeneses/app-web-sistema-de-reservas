import { useState } from 'react'
import { View } from 'react-native'
import { Calendar } from 'react-native-calendars'
import { useT } from '../i18n'
import { addDays, formatLongDay } from '../lib/format'
import { font, space } from '../theme'
import { Button, Sheet, T } from './ui'
import { useColors } from '../lib/theme'

export const BOOKING_WINDOW_DAYS = 60

/**
 * Date picker in a bottom sheet (react-native-calendars), for dates beyond the quick chips. Days are business days
 * ("YYYY-MM-DD"); the range runs 60 days from the first bookable day, in the business's timezone.
 */
export function CalendarSheet({
  visible,
  from,
  value,
  businessName,
  onClose,
  onPick,
}: {
  visible: boolean
  /** First bookable business day. */
  from: string
  value: string
  businessName: string
  onClose: () => void
  onPick: (day: string) => void
}) {
  const c = useColors()
  const { t, locale } = useT()
  const [draft, setDraft] = useState(value)
  return (
    <Sheet visible={visible} onClose={onClose}>
      <T variant="heading">{t('calendar.title')}</T>
      <T variant="small" style={{ marginTop: 2, marginBottom: space.md }}>
        {t('calendar.hint', { days: BOOKING_WINDOW_DAYS, business: businessName })}
      </T>
      <View>
        <Calendar
          key={`${locale}-${c.surface}`}
          current={draft}
          minDate={from}
          maxDate={addDays(from, BOOKING_WINDOW_DAYS)}
          firstDay={1}
          enableSwipeMonths
          onDayPress={(day) => setDraft(day.dateString)}
          markedDates={{ [draft]: { selected: true } }}
          theme={{
            calendarBackground: c.surface,
            textSectionTitleColor: c.muted,
            selectedDayBackgroundColor: c.primary,
            selectedDayTextColor: c.onPrimary,
            todayTextColor: c.primary,
            dayTextColor: c.ink,
            textDisabledColor: c.faint,
            dotColor: c.accent,
            arrowColor: c.primary,
            monthTextColor: c.ink,
            textDayFontFamily: font.semibold,
            textMonthFontFamily: font.extrabold,
            textDayHeaderFontFamily: font.bold,
            textDayFontSize: 15,
            textMonthFontSize: 17,
          }}
        />
      </View>
      <Button
        title={draft ? t('calendar.cta', { day: formatLongDay(draft, locale) }) : t('calendar.pick')}
        disabled={!draft}
        onPress={() => onPick(draft)}
        style={{ marginTop: space.lg }}
      />
    </Sheet>
  )
}
