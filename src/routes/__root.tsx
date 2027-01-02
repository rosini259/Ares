import { createRootRoute, Outlet, useRouterState } from '@tanstack/react-router'
import { LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion'
import { useEffect, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { NotFound } from '@/components/shared/NotFound'
import { RouteError } from '@/components/shared/RouteError'
import { useSyncCoachNotifications } from '@/features/notifications/hooks/useSyncCoachNotifications'
import { useCoach } from '@/hooks/useCoach'
import { ActionToastHost } from '@/components/ui/ActionToastHost'
import { useUiStore } from '@/stores/uiStore'

const PAGE_ENTER_INITIAL = { opacity: 0, y: 6 }
const PAGE_ENTER_ANIMATE = { opacity: 1, y: 0 }
const PAGE_ENTER_TRANSITION = { duration: 0.18, ease: 'easeOut' } as const

function RootLayout() {
  const { t } = useTranslation()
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

  function handleSkipClick(event: MouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    document.getElementById('main-content')?.focus()
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ErrorBoundary
          resetKey={pathname}
          fallback={(error, reset) => <RouteError error={error} reset={reset} />}
        >
          <div className="bg-background text-foreground flex min-h-screen">
            <a href="#main-content" onClick={handleSkipClick} className="skip-link">
              {t('common:skipToContent')}
            </a>
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <TopBar />
              <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
                <m.div
                  key={pathname}
                  initial={PAGE_ENTER_INITIAL}
                  animate={PAGE_ENTER_ANIMATE}
                  transition={PAGE_ENTER_TRANSITION}
                >
                  <Outlet />
                </m.div>
              </main>
            </div>
            <ActionToastHost />
          </div>
        </ErrorBoundary>
      </MotionConfig>
    </LazyMotion>
  )
}

export const Route = createRootRoute({
  component: RootLayout,
  errorComponent: RouteError,
  notFoundComponent: NotFound,
})
