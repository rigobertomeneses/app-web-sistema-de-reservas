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
  meta: { current_page: number; last_page: number; total: number; from?: number | null; to?: number | null }
}

export interface Tenant {
  slug: string
  name: string
  timezone: string
  cancellation_cutoff_hours: number
}

export interface BookingCounts {
  all: number
  pending: number
  confirmed: number
  cancelled: number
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

export interface Dashboard {
  date: string
  timezone: string
  bookings_today: number
  bookings_same_day_last_week: number
  pending_to_confirm: number
  revenue_week_cents: number
  revenue_previous_week_cents: number
  late_cancellations_month: number
}

export type AuditType = 'booking' | 'service' | 'staff'

export interface AuditEntry {
  id: number
  action: string
  auditable_type: string
  auditable_id: number
  subject: string | null
  changes: Record<string, unknown> | null
  user: User | null
  created_at: string
}
