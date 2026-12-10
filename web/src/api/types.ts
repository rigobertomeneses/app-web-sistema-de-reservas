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
