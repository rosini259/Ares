import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'

describe('QueryErrorState', () => {
  it('announces the message as an alert and calls onRetry from the button', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<QueryErrorState message="Couldn't load things." onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't load things.")
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('retryFailedQueries', () => {
  it('refetches only the queries that are in an error state', () => {
    const failed = { isError: true, refetch: vi.fn() }
    const healthy = { isError: false, refetch: vi.fn() }
    retryFailedQueries(healthy, failed)
    expect(healthy.refetch).not.toHaveBeenCalled()
    expect(failed.refetch).toHaveBeenCalledTimes(1)
  })
})
