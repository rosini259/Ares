import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GLOBAL_ERROR_MESSAGE, createQueryClient } from '@/lib/queryClient'
import { useActionToastStore } from '@/stores/actionToastStore'

describe('createQueryClient global error handling', () => {
  beforeEach(() => {
    useActionToastStore.getState().clear()
  })

  it('pushes one error toast when a query fails without data', async () => {
    const client = createQueryClient()

    await expect(
      client.fetchQuery({
        queryKey: ['failing-query'],
        queryFn: () => Promise.reject(new Error('boom')),
        retry: false,
      }),
    ).rejects.toThrow('boom')

    const toasts = useActionToastStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0]).toMatchObject({ message: GLOBAL_ERROR_MESSAGE, variant: 'error' })
  })

  it('does not stack duplicate error toasts', async () => {
    const client = createQueryClient()

    await expect(
      client.fetchQuery({
        queryKey: ['first-failure'],
        queryFn: () => Promise.reject(new Error('first')),
        retry: false,
      }),
    ).rejects.toThrow('first')

    await expect(
      client.fetchQuery({
        queryKey: ['second-failure'],
        queryFn: () => Promise.reject(new Error('second')),
        retry: false,
      }),
    ).rejects.toThrow('second')

    expect(useActionToastStore.getState().toasts).toHaveLength(1)
  })

  it('keeps the last good data and adds no toast when a refresh fails', async () => {
    const client = createQueryClient()
    const queryFn = vi
      .fn()
      .mockResolvedValueOnce('first value')
      .mockRejectedValueOnce(new Error('refresh failed'))

    await client.fetchQuery({ queryKey: ['cached-query'], queryFn, retry: false })

    await expect(
      client.fetchQuery({ queryKey: ['cached-query'], queryFn, retry: false, staleTime: 0 }),
    ).rejects.toThrow('refresh failed')

    expect(client.getQueryData(['cached-query'])).toBe('first value')
    expect(useActionToastStore.getState().toasts).toHaveLength(0)
  })

  it('pushes an error toast when a mutation fails', async () => {
    const client = createQueryClient()
    const mutation = client.getMutationCache().build(client, {
      mutationFn: () => Promise.reject(new Error('mutation failed')),
      retry: false,
    })

    await expect(mutation.execute(undefined)).rejects.toThrow('mutation failed')

    expect(useActionToastStore.getState().toasts).toHaveLength(1)
  })
})
