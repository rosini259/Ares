import type { ReactElement } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { Bell, ClipboardCheck, CreditCard, FilePen, Home, Settings, Users } from 'lucide-react'
import { SidebarDrawer } from '@/components/layout/SidebarDrawer'
import { cn } from '@/lib/utils'
import { PAGE_TITLES } from '@/lib/pages'
import { useActiveToasts } from '@/features/notifications/hooks/useActiveToasts'
import { useCoach } from '@/features/settings/hooks/useCoach'

const navItems = [
  { to: '/', key: 'home', icon: Home },
  { to: '/clients', key: 'clients', icon: Users },
  { to: '/plan-builder', key: 'plan-builder', icon: FilePen },
  { to: '/check-ins', key: 'check-ins', icon: ClipboardCheck },
  { to: '/notifications', key: 'notifications', icon: Bell },
  { to: '/subscriptions', key: 'subscriptions', icon: CreditCard },
  { to: '/settings', key: 'settings', icon: Settings },
] as const

function useActiveNav(): (to: string) => boolean {
  const pathname = useLocation().pathname
  return (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))
}

function NotificationBadge(): ReactElement | null {
  const { data: coach } = useCoach()
  const { data: toasts } = useActiveToasts(coach?.id ?? '')
  const count = toasts?.length ?? 0
  if (count === 0) return null
  return (
    <span
      aria-label={`${count} active notifications`}
      className="bg-destructive text-destructive-foreground ml-auto rounded-full px-2 py-0.5 text-xs font-medium"
    >
      {count}
    </span>
  )
}

function NavList(): ReactElement {
  const isActive = useActiveNav()
  return (
    <nav aria-label="Main navigation" className="flex flex-1 flex-col gap-1 px-3">
      {navItems.map(({ to, key, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          aria-current={isActive(to) ? 'page' : undefined}
          className={cn(
            'nav-link',
            isActive(to)
              ? 'bg-accent/10 text-accent-text'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" strokeWidth={1.5} />
          {PAGE_TITLES[key]}
          {key === 'notifications' ? <NotificationBadge /> : null}
        </Link>
      ))}
    </nav>
  )
}

function Brand(): ReactElement {
  return (
    <div className="flex h-14 shrink-0 items-center border-b px-4">
      <Link to="/" className="font-heading focus-ring text-lg font-semibold tracking-tight">
        Ares Coach App
      </Link>
    </div>
  )
}

export function Sidebar(): ReactElement {
  return (
    <>
      <aside className="bg-surface sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r lg:flex">
        <Brand />
        <NavList />
      </aside>
      <SidebarDrawer>
        <NavList />
      </SidebarDrawer>
    </>
  )
}
