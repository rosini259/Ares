import type { ReactElement } from 'react'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { ToastHost } from '@/features/notifications/components/ToastHost'
import { ActionToastHost } from '@/components/ui/ActionToastHost'
import { useUiStore } from '@/stores/uiStore'

function RootLayout(): ReactElement {
  const theme = useUiStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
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
  )
}

export const Route = createRootRoute({
  component: RootLayout,
})
