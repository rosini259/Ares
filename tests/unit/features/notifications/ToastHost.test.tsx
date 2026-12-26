import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setToastPopupsEnabled } from '@/data/coach'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { ToastHost } from '@/features/notifications/components/ToastHost'
import { firstItem } from '../../../helpers/collections'

function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } })
}

function setDesktopViewport(isDesktop: boolean): void {
  vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
    matches: isDesktop,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

function renderToastHost() {
  const queryClient = createQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastHost />
    </QueryClientProvider>,
  )
}

function dismissActiveToasts(count: number): void {
  const active = getDatabase().toasts.filter((toast) => !toast.dismissed)
  for (const toast of active.slice(0, count)) {
    toast.dismissed = true
  }
}

function panel(): HTMLElement {
  return screen.getByRole('region', { name: 'Toast notifications' })
}

describe('ToastHost', () => {
  beforeEach(() => {
    resetDatabase()
    setDesktopViewport(false)
  })

  it('renders the bell with the active count and starts collapsed above three toasts on desktop', async () => {
    setDesktopViewport(true)
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })

    expect(within(bell).getByText('5')).toBeInTheDocument()
    await waitFor(() => expect(bell).toHaveAttribute('aria-expanded', 'false'))
    expect(bell).toHaveAttribute('aria-controls', 'toast-panel')
    expect(panel()).toHaveAttribute('inert')
    expect(within(panel()).getAllByRole('listitem')).toHaveLength(5)
  })

  it('renders the panel in a body portal', async () => {
    setDesktopViewport(true)
    renderToastHost()
    await screen.findByRole('button', { name: 'Notifications, 5 active' })

    expect(panel().parentElement).toBe(document.body)
  })

  it('starts open on a desktop viewport with three or fewer toasts', async () => {
    setDesktopViewport(true)
    dismissActiveToasts(3)
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 2 active' })

    await waitFor(() => expect(bell).toHaveAttribute('aria-expanded', 'true'))
    expect(panel()).not.toHaveAttribute('inert')
  })

  it('starts collapsed on a mobile viewport even with three or fewer toasts', async () => {
    dismissActiveToasts(3)
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 2 active' })

    await waitFor(() => expect(bell).toHaveAttribute('aria-expanded', 'false'))
    expect(panel()).toHaveAttribute('inert')
  })

  it('opens and closes the panel from the bell', async () => {
    const user = userEvent.setup()
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })

    await user.click(bell)
    expect(bell).toHaveAttribute('aria-expanded', 'true')
    expect(panel()).not.toHaveAttribute('inert')

    await user.click(bell)
    expect(bell).toHaveAttribute('aria-expanded', 'false')
    expect(panel()).toHaveAttribute('inert')
  })

  it('closes the panel on Escape and returns focus to the bell', async () => {
    const user = userEvent.setup()
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })
    await user.click(bell)

    const closeButton = firstItem(
      within(panel()).getAllByRole('button', { name: 'Close notification' }),
    )
    closeButton.focus()
    expect(closeButton).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(bell).toHaveAttribute('aria-expanded', 'false')
    expect(bell).toHaveFocus()
  })

  it('hides a toast locally without persisting dismissed state', async () => {
    const user = userEvent.setup()
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })
    await user.click(bell)

    await user.click(
      firstItem(within(panel()).getAllByRole('button', { name: 'Close notification' })),
    )

    await waitFor(() => expect(within(panel()).getAllByRole('listitem')).toHaveLength(4))
    expect(getDatabase().toasts.filter((toast) => !toast.dismissed)).toHaveLength(5)
  })

  it("persists dismissal from the panel's Don't show again button", async () => {
    const user = userEvent.setup()
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })
    await user.click(bell)

    await user.click(
      firstItem(within(panel()).getAllByRole('button', { name: /Don't show again for/ })),
    )

    await waitFor(() => expect(within(panel()).getAllByRole('listitem')).toHaveLength(4))
    expect(getDatabase().toasts.filter((toast) => !toast.dismissed)).toHaveLength(4)
  })

  it('shows the queued count when more than five active toasts exist', async () => {
    const database = getDatabase()
    database.toasts.push(
      {
        id: crypto.randomUUID(),
        coachId: ids['coach-1'],
        type: 'plan_overdue',
        clientId: ids['client-1'],
        planType: 'workout',
        message: 'Extra toast 1',
        triggerDate: new Date().toISOString(),
        dismissed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: crypto.randomUUID(),
        coachId: ids['coach-1'],
        type: 'package_expired',
        clientId: ids['client-1'],
        message: 'Extra toast 2',
        triggerDate: new Date().toISOString(),
        dismissed: false,
        createdAt: new Date().toISOString(),
      },
    )
    const user = userEvent.setup()
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 7 active' })
    await user.click(bell)

    expect(within(panel()).getByText('+2 more notifications queued')).toBeInTheDocument()
    expect(within(panel()).getAllByRole('listitem')).toHaveLength(5)
  })

  it('shows an empty state when the open panel has no active toasts', async () => {
    dismissActiveToasts(5)
    setDesktopViewport(true)
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications' })

    await waitFor(() => expect(bell).toHaveAttribute('aria-expanded', 'true'))
    expect(within(panel()).getByText('No active notifications.')).toBeInTheDocument()
  })

  it('keeps collapsed panel controls out of the tab order until the bell opens it', async () => {
    const user = userEvent.setup()
    setDesktopViewport(true)
    renderToastHost()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })
    await waitFor(() => expect(panel()).toHaveAttribute('inert'))
    expect(panel()).toHaveClass('invisible')

    await user.click(bell)

    expect(panel()).not.toHaveAttribute('inert')
    expect(panel()).toHaveClass('translate-x-0')
    expect(within(panel()).getAllByRole('button', { name: 'Close notification' })).toHaveLength(5)
  })

  it('announces active toast messages through a live region', async () => {
    renderToastHost()
    const status = await screen.findByRole('status')

    await waitFor(() =>
      expect(within(status).getByText("Karim Nour's package expired")).toBeInTheDocument(),
    )
    expect(status).toHaveAttribute('aria-live', 'polite')
  })

  it('renders nothing when popups are disabled', async () => {
    setToastPopupsEnabled(ids['coach-1'], false)
    renderToastHost()

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /Notifications/ })).not.toBeInTheDocument(),
    )
    expect(screen.queryByRole('region', { name: 'Toast notifications' })).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
