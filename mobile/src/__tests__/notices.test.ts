import type { Notice } from '../api/types'
import { groupNotices, noticeTone } from '../lib/notices'

const notice = (id: string, created_at: string, read_at: string | null = null): Notice => ({
  id,
  kind: 'confirmed',
  booking_id: 1,
  title: 'Reserva confirmada',
  body: 'Lumen Spa confirmó tu visita.',
  read_at,
  created_at,
})

describe('inbox grouping', () => {
  // 15:00 UTC is 10:00 in Bogotá (UTC-5).
  const now = new Date('2026-12-13T15:00:00Z')

  it('groups by day in the business timezone: today, yesterday, then the date', () => {
    const groups = groupNotices(
      [
        notice('a', '2026-12-13T14:00:00Z'),
        notice('b', '2026-12-13T03:00:00Z'), // 22:00 on the 12th in Bogotá: yesterday, not today
        notice('c', '2026-12-10T15:00:00Z'),
      ],
      'America/Bogota',
      'es',
      now,
    )
    expect(groups.map((g) => [g.label, g.items.map((n) => n.id)])).toEqual([
      ['today', ['a']],
      ['yesterday', ['b']],
      ['jueves 10', ['c']],
    ])
  })

  it('formats older days in English when the app is in English', () => {
    const [group] = groupNotices([notice('c', '2026-12-10T15:00:00Z')], 'America/Bogota', 'en', now)
    expect(group.label).toBe('Thursday 10')
  })

  it('an empty inbox has no groups', () => {
    expect(groupNotices([], 'UTC', 'es', now)).toEqual([])
  })

  it('cancellations read as a warning, reminders as attention, confirmations as good news', () => {
    expect(noticeTone('cancelled')).toBe('danger')
    expect(noticeTone('reminder')).toBe('accent')
    expect(noticeTone('confirmed')).toBe('primary')
  })
})
