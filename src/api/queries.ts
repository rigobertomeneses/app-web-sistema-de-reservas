import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type { Booking, Paginated, Service, StaffMember } from './types'

export const useServices = () =>
  useQuery({
    queryKey: ['services'],
    queryFn: () => api<Paginated<Service>>('GET', 'services').then((r) => r.data.filter((s) => s.active)),
  })

export const useStaff = () =>
  useQuery({
    queryKey: ['staff'],
    queryFn: () => api<Paginated<StaffMember>>('GET', 'staff-members').then((r) => r.data.filter((m) => m.active)),
  })

/** A customer only receives their own bookings: the API scopes the list by role. */
export const useMyBookings = () =>
  useQuery({ queryKey: ['bookings'], queryFn: () => api<Paginated<Booking>>('GET', 'bookings').then((r) => r.data) })

export const useBooking = (id: number) =>
  useQuery({
    queryKey: ['bookings', id],
    queryFn: () => api<{ data: Booking }>('GET', `bookings/${id}`).then((r) => r.data),
  })

export function useCreateBooking() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { service_id: number; staff_member_id: number; starts_at: string; notes?: string }) =>
      api<{ data: Booking }>('POST', 'bookings', body).then((r) => r.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bookings'] }),
  })
}

export function useCancelBooking(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<{ data: Booking }>('POST', `bookings/${id}/cancel`).then((r) => r.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bookings'] }),
  })
}
