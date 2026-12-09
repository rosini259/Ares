import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import { getDatabase, resetDatabase } from '@/data/fixtures'
import { checkAndArchiveExpiredPackages } from '@/data/subscriptions'
import { useCheckAndArchiveExpiredPackages } from '@/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages'
import { clientKeys, subscriptionKeys, toastKeys } from '@/lib/queryKeys'

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useCheckAndArchiveExpiredPackages', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('does not invalidate anything when the sweep archives nothing', async () => {
    const coachId = getDatabase().coaches[0].id
    const archived = checkAndArchiveExpiredPackages(coachId)
    expect(archived).toHaveLength(1)

    const queryClient = new QueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useCheckAndArchiveExpiredPackages(), {
      wrapper: createWrapper(queryClient),
    })

    await act(async () => {
      await result.current.mutateAsync(coachId)
    })

    expect(invalidate).not.toHaveBeenCalled()
  })

  it('invalidates clients, subscriptions and toasts when it archives a client', async () => {
    const coachId = getDatabase().coaches[0].id
    const queryClient = new QueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useCheckAndArchiveExpiredPackages(), {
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
})
