import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type { Booking, Paginated, Service, StaffMember } from './types'

export interface BookingFilters {
  status?: string
  staff_member_id?: string
  from?: string
  to?: string
  page?: number
}

function query(params: Record<string, string | number | undefined>) {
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
    queryFn: () => api<Paginated<Booking>>('GET', `bookings${query({ ...filters })}`),
    placeholderData: keepPreviousData,
  })

export const useBooking = (id: number | undefined) =>
  useQuery({
    queryKey: ['bookings', 'detail', id],
    queryFn: () => api<{ data: Booking }>('GET', `bookings/${id}`).then((r) => r.data),
    enabled: id !== undefined,
  })

/** Saves a resource and refreshes every list that may show it. */
export function useSave<TBody>(resource: 'services' | 'staff-members' | 'bookings', id?: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: TBody) =>
      api<{ data: unknown }>(id ? (resource === 'bookings' ? 'PATCH' : 'PUT') : 'POST', id ? `${resource}/${id}` : resource, body),
    onSuccess: () => client.invalidateQueries({ queryKey: [resource === 'staff-members' ? 'staff' : resource] }),
  })
}

export function useBookingAction(id: number, action: 'confirm' | 'cancel') {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<{ data: Booking }>('POST', `bookings/${id}/${action}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bookings'] }),
  })
}
