import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type {
  Availability,
  Booking,
  NoticeChannel,
  NoticePage,
  NoticePreferences,
  NoticeType,
  Paginated,
  Service,
  StaffMember,
} from './types'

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
  useQuery({
    queryKey: ['bookings'],
    queryFn: () => api<Paginated<Booking>>('GET', 'bookings?per_page=100').then((r) => r.data),
  })

/** Busy intervals of every active staff member that day (business timezone). A hint: the 409 is the guarantee. */
export const useAvailability = (date: string) =>
  useQuery({
    queryKey: ['availability', date],
    queryFn: () => api<{ data: Availability }>('GET', `availability?date=${date}`).then((r) => r.data),
    staleTime: 15_000,
  })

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
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['bookings'] })
      void client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
}

export function useCancelBooking(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<{ data: Booking }>('POST', `bookings/${id}/cancel`).then((r) => r.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bookings'] }),
  })
}

/** The inbox. Polled every minute while the app is open so the Avisos badge stays current without push. */
export const useNotices = () =>
  useQuery({
    queryKey: ['notices'],
    queryFn: () => api<NoticePage>('GET', 'notifications'),
    refetchInterval: 60_000,
  })

export function useMarkNoticeRead() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api('POST', `notifications/${id}/read`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['notices'] }),
  })
}

export function useMarkAllNoticesRead() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api('POST', 'notifications/read-all'),
    onSuccess: () => client.invalidateQueries({ queryKey: ['notices'] }),
  })
}

export const useNoticePreferences = () =>
  useQuery({
    queryKey: ['notice-preferences'],
    queryFn: () => api<{ data: NoticePreferences }>('GET', 'notification-preferences').then((r) => r.data),
  })

/** Saves one switch. The screen shows the new value at once and goes back if the API says no. */
export function useUpdateNoticePreference() {
  const client = useQueryClient()
  const key = ['notice-preferences']
  return useMutation({
    mutationFn: ({ type, channel, value }: { type: NoticeType; channel: NoticeChannel; value: boolean }) =>
      api<{ data: NoticePreferences }>('PUT', 'notification-preferences', { [type]: { [channel]: value } }).then((r) => r.data),
    onMutate: async ({ type, channel, value }) => {
      await client.cancelQueries({ queryKey: key })
      const previous = client.getQueryData<NoticePreferences>(key)
      if (previous) client.setQueryData<NoticePreferences>(key, { ...previous, [type]: { ...previous[type], [channel]: value } })
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) client.setQueryData(key, context.previous)
    },
    onSuccess: (data) => client.setQueryData(key, data),
  })
}
