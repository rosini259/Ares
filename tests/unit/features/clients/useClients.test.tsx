import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { resetDatabase } from '@/data/fixtures'
import { useClients } from '@/features/clients/hooks/useClients'

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useClients', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('keeps the previous page rows while the next page is fetching', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { result, rerender } = renderHook(
      ({ page }: { page: number }) =>
        useClients({ query: '', status: 'active', page, pageSize: 3 }),
      { wrapper: createWrapper(queryClient), initialProps: { page: 1 } },
    )

    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.data?.clients.map((client) => client.name)).toEqual([
      'Aya Mansour',
      'Omar Haddad',
      'Lina Saleh',
    ])

    rerender({ page: 2 })
    expect(result.current.isFetching).toBe(true)
    expect(result.current.isPlaceholderData).toBe(true)
    expect(result.current.data?.clients.map((client) => client.name)).toEqual([
      'Aya Mansour',
      'Omar Haddad',
      'Lina Saleh',
    ])

    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false))
    expect(result.current.data?.clients.map((client) => client.name)).toEqual([
      'Karim Nour',
      'Tarek Zaki',
      'Hany Farouk',
    ])
  })
})
