import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { act, render, renderHook, waitFor } from '@testing-library/react'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { useSyncCoachNotifications } from '@/features/notifications/hooks/useSyncCoachNotifications'
import { clientKeys, subscriptionKeys, toastKeys } from '@/lib/queryKeys'
import { useUiStore } from '@/stores/uiStore'

const TWO_DAYS_MS = 2 * 86_400_000

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

function expirePackageOne(): void {
  const clientPackage = getDatabase().clientPackages.find((item) => item.id === ids['package-1'])
  if (!clientPackage) {
    throw new Error('Seed package-1 is missing')
  }
  clientPackage.expiryDate = new Date(Date.now() - TWO_DAYS_MS).toISOString()
}

describe('useSyncCoachNotifications', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    document.documentElement.classList.remove('dark')
  })

  it('invalidates clients, subscriptions and toasts after syncing', async () => {
    const coachId = ids['coach-1']
    const queryClient = new QueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useSyncCoachNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    await act(async () => {
      await result.current.mutateAsync(coachId)
    })

    const invalidatedKeys = invalidate.mock.calls.map(([filters]) => filters?.queryKey)
    expect(invalidatedKeys).toContainEqual(clientKeys.all)
    expect(invalidatedKeys).toContainEqual(subscriptionKeys.all)
    expect(invalidatedKeys).toContainEqual(toastKeys.all)
  })

  it('runs in the app shell on any route and archives an expired package', async () => {
    expirePackageOne()
    const database = getDatabase()
    const router = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ['/clients'] }),
    })
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(database.clients.find((client) => client.id === ids['client-1'])?.isActive).toBe(false)
      expect(
        database.toasts.some(
          (toast) => toast.clientId === ids['client-1'] && toast.type === 'package_expired',
        ),
      ).toBe(true)
    })
  })
})
