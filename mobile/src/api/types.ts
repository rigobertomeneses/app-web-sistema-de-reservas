export type Role = 'owner' | 'staff' | 'customer'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface Service {
  id: number
  name: string
  description: string | null
  duration_minutes: number
  price_cents: number
  active: boolean
}

export interface StaffMember {
  id: number
  name: string
  active: boolean
}

export interface Booking {
  id: number
  status: BookingStatus
  starts_at: string
  ends_at: string
  price_cents: number
  notes: string | null
  cancelled_at: string | null
  cancelled_late: boolean
  service: Service
  staff_member: StaffMember
  customer: User
}

export interface Paginated<T> {
  data: T[]
  meta: { current_page: number; last_page: number; total: number }
}

/** Public data of the business the customer signed into. */
export interface Tenant {
  slug: string
  name: string
  timezone: string
  cancellation_cutoff_hours: number
}

export interface BusyInterval {
  starts_at: string
  ends_at: string
}

export interface Availability {
  date: string
  timezone: string
  staff: { staff_member_id: number; name: string; busy: BusyInterval[] }[]
}

export type NoticeKind = 'created' | 'confirmed' | 'cancelled' | 'rescheduled' | 'reminder'

/** An entry of the in-app inbox; the API writes title and body in the request's language. */
export interface Notice {
  id: string
  kind: NoticeKind
  booking_id: number | null
  title: string
  body: string
  read_at: string | null
  created_at: string
}

export interface NoticePage {
  data: Notice[]
  meta: { unread: number; current_page: number; last_page: number; total: number }
}

export type NoticeType = 'confirmations' | 'reminders' | 'changes' | 'news'
export type NoticeChannel = 'push' | 'in_app'
export type NoticePreferences = Record<NoticeType, Record<NoticeChannel, boolean>>
