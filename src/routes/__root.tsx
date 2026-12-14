import type { ReactElement } from 'react'
import { createRootRoute, Outlet, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { NotFound } from '@/components/shared/NotFound'
import { RouteError } from '@/components/shared/RouteError'
import { ToastHost } from '@/features/notifications/components/ToastHost'
import { useSyncCoachNotifications } from '@/features/notifications/hooks/useSyncCoachNotifications'
import { useCoach } from '@/features/settings/hooks/useCoach'
import { ActionToastHost } from '@/components/ui/ActionToastHost'
import { useUiStore } from '@/stores/uiStore'

function RootLayout(): ReactElement {
  const theme = useUiStore((s) => s.theme)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { data: coach } = useCoach()
  const coachId = coach?.id ?? ''
  const { mutate: syncNotifications } = useSyncCoachNotifications()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    if (coachId) {
      syncNotifications(coachId)
    }
  }, [coachId, syncNotifications])

  return (
    <ErrorBoundary
      resetKey={pathname}
      fallback={(error, reset) => <RouteError error={error} reset={reset} />}
    >
      <div className="bg-background text-foreground flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
        <ToastHost />
        <ActionToastHost />
      </div>
    </ErrorBoundary>
  )
}

export const Route = createRootRoute({
  component: RootLayout,
  errorComponent: RouteError,
  notFoundComponent: NotFound,
})
