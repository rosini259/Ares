import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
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

describe('Client page', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    document.documentElement.classList.remove('dark')
  })

  it('shows the client name for an owned client', async () => {
    renderAt(`/clients/${ids['client-1']}`)
    expect(await screen.findByRole('heading', { name: 'Client' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Aya Mansour' })).toBeInTheDocument()
  })

  it('keeps the tab panel out of the tab order', async () => {
    renderAt(`/clients/${ids['client-1']}`)
    expect(await screen.findByRole('tabpanel')).toHaveAttribute('tabindex', '-1')
  })

  it('shows a not-found state for a non-UUID id', async () => {
    renderAt('/clients/not-a-uuid')
    expect(await screen.findByText('Client not found.')).toBeInTheDocument()
  })

  it('shows a not-found state for an unknown client', async () => {
    renderAt('/clients/00000000-0000-4000-8000-00000000ffff')
    expect(await screen.findByText('Client not found.')).toBeInTheDocument()
  })

  it('does not reveal data for a client owned by another coach', async () => {
    getDatabase().clients.push({
      id: '00000000-0000-4000-8000-00000000aaaa',
      coachId: '11111111-1111-4111-8111-111111111111',
      name: 'Foreign Client',
      phone: '+201000000009',
      email: 'foreign@example.test',
      isActive: true,
      tags: [],
      createdAt: new Date().toISOString(),
    })
    renderAt('/clients/00000000-0000-4000-8000-00000000aaaa')
    expect(await screen.findByText('Client not found.')).toBeInTheDocument()
    expect(screen.queryByText('Foreign Client')).not.toBeInTheDocument()
  })

  it('navigates back to the clients list from the back button', async () => {
    const user = userEvent.setup()
    renderAt(`/clients/${ids['client-1']}`)
    await user.click(await screen.findByRole('button', { name: /Back to clients/ }))
    expect(await screen.findByRole('heading', { name: 'Clients' })).toBeInTheDocument()
  })

  it('saves the coach-private note from the Notes tab', async () => {
    const user = userEvent.setup()
    renderAt(`/clients/${ids['client-1']}`)
    await user.click(await screen.findByRole('button', { name: 'Notes' }))
    const textarea = await screen.findByRole('textbox', { name: /Private note about Aya Mansour/ })
    await user.clear(textarea)
    await user.type(textarea, 'Prefers late afternoon check-ins.')
    await user.click(screen.getByRole('button', { name: 'Save note' }))
    expect(await screen.findByText('Note saved')).toBeInTheDocument()
    expect(getDatabase().clients.find((c) => c.id === ids['client-1'])?.coachNotes).toBe(
      'Prefers late afternoon check-ins.',
    )
  })

  it('pre-fills the coach note with the stored value on the Notes tab', async () => {
    getDatabase().clients.find((c) => c.id === ids['client-1'])!.coachNotes = 'Likes Mondays.'
    renderAt(`/clients/${ids['client-1']}`)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Notes' }))
    expect(
      await screen.findByRole('textbox', { name: /Private note about Aya Mansour/ }),
    ).toHaveValue('Likes Mondays.')
  })

  it('renders the change-per-check-in chart on the Progress tab', async () => {
    renderAt(`/clients/${ids['client-1']}`)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Progress' }))
    expect(await screen.findByText(/70 kg → 68.5 kg/)).toBeInTheDocument()
    expect(await screen.findByText('Change per check-in')).toBeInTheDocument()
  })
})
