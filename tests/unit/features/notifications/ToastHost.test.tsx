import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToastHost } from '@/features/notifications/components/ToastHost'
import { resetDatabase } from '@/data/fixtures'

function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } })
}

describe('ToastHost', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('renders nothing when there are no visible toasts', async () => {
    // Dismiss all active toasts via direct data mutation before render
    const { getDatabase } = await import('@/data/fixtures')
    for (const toast of getDatabase().toasts) {
      toast.dismissed = true
    }
    const queryClient = createQueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <ToastHost />
      </QueryClientProvider>,
    )
    await waitFor(() => expect(screen.queryAllByRole('status')).toHaveLength(0))
  })

  it('renders visible toasts with elapsed time', async () => {
    const queryClient = createQueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <ToastHost />
      </QueryClientProvider>,
    )
    expect(await screen.findByText("Karim Nour's package expired")).toBeInTheDocument()
    expect(screen.getAllByText('2 days ago').length).toBeGreaterThan(0)
  })

  it('closes a toast locally without persisting dismissed state', async () => {
    const user = userEvent.setup()
    const queryClient = createQueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <ToastHost />
      </QueryClientProvider>,
    )
    const closeButtons = await screen.findAllByRole('button', { name: 'Close notification' })
    const initialCount = closeButtons.length
    await user.click(closeButtons[0])
    await waitFor(() => expect(screen.queryAllByRole('status')).toHaveLength(initialCount - 1))
    const { getDatabase } = await import('@/data/fixtures')
    const activeCount = getDatabase().toasts.filter((toast) => !toast.dismissed).length
    expect(activeCount).toBe(initialCount)
  })

  it("persists dismiss via Don't show again button", async () => {
    const user = userEvent.setup()
    const queryClient = createQueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <ToastHost />
      </QueryClientProvider>,
    )
    const dismissButtons = await screen.findAllByRole('button', { name: /Don't show again for/ })
    const initialCount = dismissButtons.length
    await user.click(dismissButtons[0])
    await waitFor(() => expect(screen.queryAllByRole('status')).toHaveLength(initialCount - 1))
    const { getDatabase } = await import('@/data/fixtures')
    const activeCount = getDatabase().toasts.filter((toast) => !toast.dismissed).length
    expect(activeCount).toBe(initialCount - 1)
  })

  it('shows queued count when more than 5 active toasts exist', async () => {
    const { getDatabase } = await import('@/data/fixtures')
    const database = getDatabase()
    // Add 2 extra active toasts to exceed cap of 5
    database.toasts.push(
      {
        id: crypto.randomUUID(),
        coachId: database.coaches[0].id,
        type: 'plan_overdue',
        clientId: database.clients[0].id,
        planType: 'workout',
        message: 'Extra toast 1',
        triggerDate: new Date().toISOString(),
        dismissed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: crypto.randomUUID(),
        coachId: database.coaches[0].id,
        type: 'package_expired',
        clientId: database.clients[0].id,
        message: 'Extra toast 2',
        triggerDate: new Date().toISOString(),
        dismissed: false,
        createdAt: new Date().toISOString(),
      },
    )
    const queryClient = createQueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <ToastHost />
      </QueryClientProvider>,
    )
    expect(await screen.findByText('+2 more notifications queued')).toBeInTheDocument()
    expect(screen.queryAllByRole('status')).toHaveLength(5)
  })
})
