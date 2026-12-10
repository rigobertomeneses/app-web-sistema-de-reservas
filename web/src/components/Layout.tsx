import { NavLink, Navigate, Outlet } from 'react-router'
import { useSession } from '../auth/useSession'

export function Layout() {
  const { token, user, tenant, isOwner, logout } = useSession()
  if (!token || !user) return <Navigate to="/login" replace />

  const links = [
    { to: '/bookings', label: 'Bookings' },
    { to: '/services', label: 'Services' },
    { to: '/staff', label: 'Staff' },
    ...(isOwner ? [{ to: '/audit', label: 'Audit log' }] : []),
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-6 py-4">
          <span className="font-semibold text-indigo-700">{tenant}</span>
          <nav className="flex gap-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm ${isActive ? 'font-semibold text-slate-900' : 'text-slate-500 hover:text-slate-800'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm text-slate-600">
            <span>
              {user.name} · {user.role}
            </span>
            <button onClick={logout} className="text-indigo-600 hover:underline">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
