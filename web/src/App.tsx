import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { Layout } from './components/Layout'
import { OwnerOnly } from './components/OwnerOnly'
import { AuditLogPage } from './pages/AuditLogPage'
import { BookingDetailPage } from './pages/bookings/BookingDetailPage'
import { BookingFormPage } from './pages/bookings/BookingFormPage'
import { BookingsListPage } from './pages/bookings/BookingsListPage'
import { LoginPage } from './pages/LoginPage'
import { ServiceFormPage } from './pages/services/ServiceFormPage'
import { ServicesListPage } from './pages/services/ServicesListPage'
import { StaffPage } from './pages/staff/StaffPage'
import { TodayPage } from './pages/TodayPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/today" replace /> },
      { path: 'today', element: <TodayPage /> },
      { path: 'bookings', element: <BookingsListPage /> },
      { path: 'bookings/new', element: <BookingFormPage /> },
      { path: 'bookings/:id', element: <BookingDetailPage /> },
      { path: 'bookings/:id/edit', element: <BookingFormPage /> },
      { path: 'services', element: <ServicesListPage /> },
      { path: 'services/new', element: <ServiceFormPage /> },
      { path: 'services/:id/edit', element: <ServiceFormPage /> },
      { path: 'staff', element: <StaffPage /> },
      { path: 'audit', element: <OwnerOnly><AuditLogPage /></OwnerOnly> },
      { path: '*', element: <Navigate to="/today" replace /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
