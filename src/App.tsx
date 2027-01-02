import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Direction } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { routeTree } from './routeTree.gen'
import { queryClient } from './lib/queryClient'
import { RouteError } from '@/components/shared/RouteError'
import { RoutePending } from '@/components/shared/RoutePending'

const router = createRouter({
  routeTree,
  defaultErrorComponent: RouteError,
  defaultPendingComponent: RoutePending,
  defaultPendingMs: 0,
  defaultPendingMinMs: 0,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export function App() {
  const { i18n } = useTranslation()
  const direction = i18n.language === 'ar' ? 'rtl' : 'ltr'

  return (
    <Direction.Provider dir={direction}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </Direction.Provider>
  )
}
