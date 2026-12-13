import type { Notice, NoticeKind } from '../api/types'
import type { Locale } from '../i18n'
import { addDays, businessToday, formatLongDay } from './format'

export interface NoticeGroup {
  /** "YYYY-MM-DD" in the business's timezone. */
  day: string
  /** 'today', 'yesterday' or the formatted day. */
  label: 'today' | 'yesterday' | string
  items: Notice[]
}

/** Inbox entries grouped by day in the business's timezone, newest day first (the API already sorts them). */
export function groupNotices(notices: Notice[], timeZone: string, locale: Locale, now = new Date()): NoticeGroup[] {
  const today = businessToday(timeZone, now)
  const yesterday = addDays(today, -1)
  const groups: NoticeGroup[] = []
  for (const notice of notices) {
    const day = businessToday(timeZone, new Date(notice.created_at))
    let group = groups.find((g) => g.day === day)
    if (!group) {
      group = { day, label: day === today ? 'today' : day === yesterday ? 'yesterday' : formatLongDay(day, locale), items: [] }
      groups.push(group)
    }
    group.items.push(notice)
  }
  return groups
}

export const noticeIcon: Record<NoticeKind, 'check-circle' | 'calendar' | 'x-circle' | 'refresh-cw' | 'bell'> = {
  created: 'calendar',
  confirmed: 'check-circle',
  cancelled: 'x-circle',
  rescheduled: 'refresh-cw',
  reminder: 'bell',
}

/** Warm tone for what needs attention (a cancellation, a reminder), brand tone for good news. */
export const noticeTone = (kind: NoticeKind): 'primary' | 'accent' | 'danger' =>
  kind === 'cancelled' ? 'danger' : kind === 'reminder' || kind === 'rescheduled' ? 'accent' : 'primary'
