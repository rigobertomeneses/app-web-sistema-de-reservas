import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ApiError } from '../api/client'
import { session } from '../auth/session'
import { useSession } from '../auth/useSession'
import { Loading } from '../components/ui'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // A 4xx will not fix itself by retrying; network errors and 5xx get one more try.
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1,
    },
  },
})

export default function RootLayout() {
  const { ready, token } = useSession()

  useEffect(() => {
    void session.hydrate()
  }, [])

  useEffect(() => {
    // Another person's cached data must not survive a sign-out.
    if (!token) queryClient.clear()
  }, [token])

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        {ready ? (
          <Stack>
            <Stack.Protected guard={Boolean(token)}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="book/[serviceId]" options={{ title: 'Book' }} />
              <Stack.Screen name="bookings/[id]" options={{ title: 'Booking' }} />
            </Stack.Protected>
            <Stack.Protected guard={!token}>
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="register" options={{ title: 'Create account' }} />
            </Stack.Protected>
          </Stack>
        ) : (
          <Loading />
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
