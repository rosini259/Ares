import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { checkAndArchiveExpiredPackages, getClientPackage } from '@/data/subscriptions'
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

describe('Subscriptions page', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('lists the coach offers newest first', async () => {
    renderAt('/subscriptions')

    expect(await screen.findByRole('heading', { name: 'Subscriptions' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Your offers' })).toBeInTheDocument()
    expect(await screen.findByText('Elite Annual')).toBeInTheDocument()
    expect(screen.getByText('Weekly Kickstart')).toBeInTheDocument()
  })

  it('creates an offer from the dialog', async () => {
    const user = userEvent.setup()
    renderAt('/subscriptions')
    await screen.findByText('Weekly Kickstart')

    await user.click(screen.getByRole('button', { name: 'New offer' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Title'), 'Flash Sale')
    await user.clear(within(dialog).getByLabelText('Duration (days)'))
    await user.type(within(dialog).getByLabelText('Duration (days)'), '15')
    await user.clear(within(dialog).getByLabelText('Price ($)'))
    await user.type(within(dialog).getByLabelText('Price ($)'), '79')
    await user.click(within(dialog).getByRole('button', { name: 'Create offer' }))

    expect(await screen.findByText('Flash Sale')).toBeInTheDocument()
    expect(getDatabase().subscriptionOffers).toHaveLength(6)
    expect(useActionToastStore.getState().toasts[0]?.message).toBe('Subscription offer created')
  })

  it('edits an existing offer', async () => {
    const user = userEvent.setup()
    renderAt('/subscriptions')
    await screen.findByText('Weekly Kickstart')

    await user.click(screen.getByRole('button', { name: 'Edit Weekly Kickstart' }))
    const dialog = await screen.findByRole('dialog')
    await user.clear(within(dialog).getByLabelText('Title'))
    await user.type(within(dialog).getByLabelText('Title'), 'Weekly Kickstart Plus')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Weekly Kickstart Plus')).toBeInTheDocument()
    expect(screen.queryByText('Weekly Kickstart')).not.toBeInTheDocument()
  })

  it('deletes an offer after confirmation', async () => {
    const user = userEvent.setup()
    renderAt('/subscriptions')
    await screen.findByText('Weekly Kickstart')

    await user.click(screen.getByRole('button', { name: 'Delete Weekly Kickstart' }))
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Delete offer' }))

    await waitFor(() => {
      expect(screen.queryByText('Weekly Kickstart')).not.toBeInTheDocument()
    })
    expect(getDatabase().subscriptionOffers).toHaveLength(4)
  })

  it('assigns an offer to an archived client and reactivates them', async () => {
    checkAndArchiveExpiredPackages(ids['coach-1'])
    expect(getClientPackage(ids['client-4'])?.isActive).toBe(false)

    const user = userEvent.setup()
    renderAt('/subscriptions')
    await screen.findByText('Weekly Kickstart')

    await user.click(screen.getByRole('button', { name: 'Assign Weekly Kickstart to a client' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(await within(dialog).findByRole('option', { name: /Karim Nour/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Assign to client' }))

    await waitFor(() => {
      expect(getClientPackage(ids['client-4'])?.subscriptionOfferTitle).toBe('Weekly Kickstart')
      expect(getClientPackage(ids['client-4'])?.isActive).toBe(true)
    })
    expect(getDatabase().clients.find((client) => client.id === ids['client-4'])?.isActive).toBe(
      true,
    )
    expect(useActionToastStore.getState().toasts[0]?.message).toBe(
      'Weekly Kickstart assigned to Karim Nour',
    )
  })

  it('shows the client package card on the client page', async () => {
    renderAt(`/clients/${ids['client-1']}`)

    expect(await screen.findByRole('heading', { name: 'Aya Mansour' })).toBeInTheDocument()
    expect(await screen.findByText(/Package expiry/)).toBeInTheDocument()
  })

  it('hides archived clients when the archived switch is turned off', async () => {
    checkAndArchiveExpiredPackages(ids['coach-1'])
    const user = userEvent.setup()
    renderAt('/subscriptions')
    await screen.findByText('Weekly Kickstart')

    await user.click(screen.getByRole('button', { name: 'Assign Weekly Kickstart to a client' }))
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByRole('option', { name: /Karim Nour/ })).toBeInTheDocument()

    await user.click(within(dialog).getByRole('switch', { name: 'Show archived clients' }))

    await waitFor(() => {
      expect(within(dialog).queryByRole('option', { name: /Karim Nour/ })).not.toBeInTheDocument()
    })
  })
})
