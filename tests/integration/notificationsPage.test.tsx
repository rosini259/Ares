import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUiStore } from '@/stores/uiStore'

function renderAt(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

async function openNotificationsPage(): Promise<HTMLElement> {
  renderAt('/notifications')
  await screen.findByRole('heading', { name: 'Notifications' })
  return screen.findByRole('list', { name: 'Notifications' })
}

describe('Notifications page', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('lists every notification, including dismissed ones', async () => {
    const list = await openNotificationsPage()

    expect(within(list).getByText("Karim Nour's package expired")).toBeInTheDocument()
    expect(
      within(list).getByText("Omar Haddad's nutrition plan checkpoint is overdue"),
    ).toBeInTheDocument()

    const dismissed = within(list)
      .getByText("Sarah Younes's workout plan checkpoint is overdue")
      .closest('li')
    if (!dismissed) {
      throw new Error('Dismissed notification item not found')
    }
    expect(within(dismissed).getByText('Dismissed')).toBeInTheDocument()
  })

  it('filters by type with OR semantics and restores everything with both selected', async () => {
    const user = userEvent.setup()
    const list = await openNotificationsPage()

    await user.click(screen.getByRole('button', { name: 'Plan overdue' }))
    await waitFor(() => {
      expect(within(list).queryByText("Karim Nour's package expired")).not.toBeInTheDocument()
    })
    expect(
      within(list).getByText("Karim Nour's workout plan checkpoint is overdue"),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Package expired' }))
    expect(await within(list).findByText("Karim Nour's package expired")).toBeInTheDocument()
    expect(
      within(list).getByText("Karim Nour's workout plan checkpoint is overdue"),
    ).toBeInTheDocument()
  })

  it('gives the notification card an accessible name that contains its visible text', async () => {
    const list = await openNotificationsPage()
    const message = "Karim Nour's package expired"

    const card = within(list).getByText(message).closest('button')
    if (!card) {
      throw new Error('Notification card not found')
    }
    expect(card).not.toHaveAttribute('aria-label')
    expect(card.textContent).toContain(message)
  })

  it('navigates to the related client page when a notification is clicked', async () => {
    const user = userEvent.setup()
    const list = await openNotificationsPage()

    const card = within(list).getByText("Karim Nour's package expired").closest('button')
    if (!card) {
      throw new Error('Notification card not found')
    }
    await user.click(card)

    expect(await screen.findByRole('heading', { name: 'Karim Nour' })).toBeInTheDocument()
  })

  it('shows a message toast without navigating away', async () => {
    const user = userEvent.setup()
    const list = await openNotificationsPage()

    await user.click(
      within(list).getByRole('button', { name: "Message about Karim Nour's package expired" }),
    )

    await waitFor(() => {
      expect(useActionToastStore.getState().toasts).toHaveLength(1)
    })
    expect(useActionToastStore.getState().toasts[0]?.message).toBe(
      'Messaging client is coming in Release 2',
    )
    expect(screen.getByRole('heading', { name: 'Notifications' })).toBeInTheDocument()
  })

  it('hides a popup without dismissing the notification', async () => {
    const user = userEvent.setup()
    const list = await openNotificationsPage()
    await user.click(screen.getByRole('button', { name: /^Notifications/ }))

    const panel = screen.getByRole('region', { name: 'Toast notifications' })
    const target = within(panel)
      .getAllByRole('listitem')
      .find((item) => within(item).queryByText("Karim Nour's package expired"))
    if (!target) {
      throw new Error('Expected popup for the expired package was not found')
    }
    await user.click(within(target).getByRole('button', { name: 'Close notification' }))

    const toast = getDatabase().toasts.find((item) => item.id === ids['toast-1'])
    expect(toast?.dismissed).toBe(false)
    expect(within(list).getByText("Karim Nour's package expired")).toBeInTheDocument()
  })

  it('marks the notification dismissed immediately when its popup is dismissed', async () => {
    const user = userEvent.setup()
    const list = await openNotificationsPage()
    await user.click(screen.getByRole('button', { name: /^Notifications/ }))

    const panel = screen.getByRole('region', { name: 'Toast notifications' })
    const target = within(panel)
      .getAllByRole('listitem')
      .find((item) => within(item).queryByText("Karim Nour's package expired"))
    if (!target) {
      throw new Error('Expected popup for the expired package was not found')
    }
    await user.click(
      within(target).getByRole('button', {
        name: "Don't show again for Karim Nour's package expired",
      }),
    )

    const item = within(list).getByText("Karim Nour's package expired").closest('li')
    if (!item) {
      throw new Error('Notification item not found')
    }
    await waitFor(() => expect(within(item).getByText('Dismissed')).toBeInTheDocument())
    expect(getDatabase().toasts.find((toast) => toast.id === ids['toast-1'])?.dismissed).toBe(true)
  })

  it('keeps a dismissed notification in the history', async () => {
    const user = userEvent.setup()
    const list = await openNotificationsPage()

    await user.click(
      within(list).getByRole('button', { name: "Don't show again: Karim Nour's package expired" }),
    )

    await waitFor(() => {
      const toast = getDatabase().toasts.find((item) => item.id === ids['toast-1'])
      expect(toast?.dismissed).toBe(true)
    })

    const item = within(list).getByText("Karim Nour's package expired").closest('li')
    if (!item) {
      throw new Error('Notification item not found after dismissal')
    }
    expect(within(item).getByText('Dismissed')).toBeInTheDocument()
  })
})
