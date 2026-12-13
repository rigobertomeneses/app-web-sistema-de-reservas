import { useQueryClient } from '@tanstack/react-query'
import { CalendarDays, History, House, LogOut, Tag, Users, type LucideIcon } from 'lucide-react'
import { NavLink, Navigate, Outlet } from 'react-router'
import { useDashboard } from '../api/queries'
import { useSession } from '../auth/useSession'
import { useT, type MessageKey } from '../i18n'
import { businessToday } from '../lib/format'
import { Brand } from './Brand'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'
import { Avatar } from './ui'

function NavItem({ to, icon: Icon, label, badge }: { to: string; icon: LucideIcon; label: string; badge?: number }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex h-12 items-center gap-3 rounded-2xl px-4 text-[16px] transition ${
          isActive ? 'bg-primary-soft font-bold text-link' : 'font-semibold text-muted hover:bg-canvas hover:text-ink'
        }`
      }
    >
      <Icon className="size-5" aria-hidden />
      <span className="flex-1">{label}</span>
      {badge ? (
        <span className="flex size-6 items-center justify-center rounded-full bg-accent text-xs font-extrabold text-on-accent">
          {badge}
        </span>
      ) : null}
    </NavLink>
  )
}

export function Layout() {
  const { token, user, business, timezone, isOwner, logout } = useSession()
  const { t } = useT()
  const client = useQueryClient()
  const signedIn = Boolean(token && user)
  // The same query "Today" uses, so the badge and the KPI never disagree.
  const dashboard = useDashboard(signedIn ? businessToday(timezone) : '')

  if (!signedIn || !user) return <Navigate to="/login" replace />

  async function signOut() {
    await logout()
    client.clear()
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[280px] shrink-0 flex-col border-r border-card-line bg-side px-5 py-7">
        <div className="px-2">
          <Brand />
        </div>
        <div className="mt-7 rounded-2xl border border-card-line bg-canvas px-4 py-3">
          <p className="text-sm text-faint">{t('nav.business')}</p>
          <p className="font-bold">{business?.name}</p>
        </div>
        <nav aria-label={t('nav.main')} className="mt-6 flex flex-col gap-1.5">
          <NavItem to="/today" icon={House} label={t('nav.today')} />
          <NavItem to="/bookings" icon={CalendarDays} label={t('nav.bookings')} badge={dashboard.data?.pending_to_confirm} />
          <NavItem to="/services" icon={Tag} label={t('nav.services')} />
          <NavItem to="/staff" icon={Users} label={t('nav.staff')} />
          {isOwner && (
            <>
              <p className="mt-5 mb-1 px-4 text-xs font-bold tracking-[0.14em] text-faint uppercase">{t('nav.ownerOnly')}</p>
              <NavItem to="/audit" icon={History} label={t('nav.audit')} />
            </>
          )}
        </nav>
        <div className="mt-auto border-t border-card-line pt-5">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{user.name}</p>
              <p className="text-sm text-faint">{t(`role.${user.role}` as MessageKey)}</p>
            </div>
            <button
              onClick={signOut}
              aria-label={t('nav.signOut')}
              title={t('nav.signOut')}
              className="flex size-10 items-center justify-center rounded-xl text-muted hover:bg-canvas hover:text-ink"
            >
              <LogOut className="size-5" aria-hidden />
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}
