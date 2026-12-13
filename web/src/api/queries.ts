import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type {
  AuditEntry,
  AuditType,
  Availability,
  Booking,
  BookingCounts,
  Dashboard,
  Paginated,
  Service,
  StaffMember,
  User,
} from './types'

export interface BookingFilters {
  status?: string
  staff_member_id?: string
  from?: string
  to?: string
  search?: string
  page?: number
  per_page?: number
}

export function query(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value))
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const useServices = () =>
  useQuery({ queryKey: ['services'], queryFn: () => api<Paginated<Service>>('GET', 'services') })

export const useService = (id: number | undefined) =>
  useQuery({
    queryKey: ['services', id],
    queryFn: () => api<{ data: Service }>('GET', `services/${id}`).then((r) => r.data),
    enabled: id !== undefined,
  })

export const useStaff = () =>
  useQuery({ queryKey: ['staff'], queryFn: () => api<Paginated<StaffMember>>('GET', 'staff-members') })

export const useBookings = (filters: BookingFilters) =>
  useQuery({
    queryKey: ['bookings', filters],
    queryFn: () => api<Paginated<Booking> & { counts: BookingCounts }>('GET', `bookings${query({ ...filters })}`),
    placeholderData: keepPreviousData,
  })

export const useBooking = (id: number | undefined) =>
  useQuery({
    queryKey: ['bookings', 'detail', id],
    queryFn: () => api<{ data: Booking }>('GET', `bookings/${id}`).then((r) => r.data),
    enabled: id !== undefined,
  })

/** Indicators of one business day for "Today". Owner and staff only. */
export const useDashboard = (date: string) =>
  useQuery({
    queryKey: ['bookings', 'dashboard', date],
    queryFn: () => api<{ data: Dashboard }>('GET', `dashboard${query({ date })}`).then((r) => r.data),
  })

/** Busy intervals per staff member on a business day: a hint for the form, the 409 stays the guarantee. */
export const useAvailability = (date: string, enabled = true) =>
  useQuery({
    queryKey: ['bookings', 'availability', date],
    queryFn: () => api<{ data: Availability }>('GET', `availability${query({ date })}`).then((r) => r.data),
    enabled: enabled && date !== '',
    staleTime: 15_000,
  })

export const useCustomers = (search: string) =>
  useQuery({
    queryKey: ['customers', search],
    queryFn: () => api<Paginated<User>>('GET', `customers${query({ search })}`),
    placeholderData: keepPreviousData,
  })

export const useAuditLog = (type: AuditType | '', page: number) =>
  useQuery({
    queryKey: ['audit', type, page],
    queryFn: () => api<Paginated<AuditEntry>>('GET', `audit-logs${query({ type, page })}`),
    placeholderData: keepPreviousData,
  })

/** Saves a resource and refreshes every list that may show it (bookings also refresh "Today" and availability). */
export function useSave<TBody>(resource: 'services' | 'staff-members' | 'bookings', id?: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: TBody) =>
      api<{ data: unknown }>(id ? (resource === 'bookings' ? 'PATCH' : 'PUT') : 'POST', id ? `${resource}/${id}` : resource, body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: [resource === 'staff-members' ? 'staff' : resource] })
      client.invalidateQueries({ queryKey: ['audit'] })
    },
  })
}

export function useBookingAction(id: number, action: 'confirm' | 'cancel') {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<{ data: Booking }>('POST', `bookings/${id}/${action}`),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['bookings'] })
      client.invalidateQueries({ queryKey: ['audit'] })
    },
  })
}
