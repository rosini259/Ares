import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { clientKeys } from '@/lib/queryKeys'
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
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { ...result, queryClient }
}

describe('Clients page', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('shows only active clients by default', async () => {
    renderAt('/clients')
    expect(await screen.findByRole('heading', { name: 'Clients' })).toBeInTheDocument()
    expect(await screen.findByText('Aya Mansour')).toBeInTheDocument()
    expect(screen.getByText('Omar Haddad')).toBeInTheDocument()
    expect(screen.queryByText('Sarah Younes')).not.toBeInTheDocument()
    expect(screen.queryByText('Dina Adel')).not.toBeInTheDocument()
  })

  it('searches clients by name', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    const search = await screen.findByRole('searchbox', { name: 'Search clients' })
    await user.type(search, 'Omar')
    expect(await screen.findByText('Omar Haddad', {}, { timeout: 2000 })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Aya Mansour')).not.toBeInTheDocument(), {
      timeout: 2000,
    })
  })

  it('clears the search query via the clear button', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    const search = await screen.findByRole('searchbox', { name: 'Search clients' })
    await user.type(search, 'Omar')
    expect(await screen.findByText('Omar Haddad', {}, { timeout: 2000 })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument(),
    )
    expect(await screen.findByText('Aya Mansour')).toBeInTheDocument()
  })

  it('shows an empty message when nothing matches the search', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    const search = await screen.findByRole('searchbox', { name: 'Search clients' })
    await user.type(search, 'no-such-client')
    expect(
      await screen.findByText('No clients match your current filters.', {}, { timeout: 2000 }),
    ).toBeInTheDocument()
  })

  it('switches between active, archived, and all filters', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Archived' }))
    expect(await screen.findByText('Sarah Younes')).toBeInTheDocument()
    expect(screen.queryByText('Aya Mansour')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'All' }))
    expect(await screen.findByText('Sarah Younes')).toBeInTheDocument()
    expect(screen.getByText('Aya Mansour')).toBeInTheDocument()
  })

  it('creates a client via the add client dialog', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Add client' }))
    const dialog = await screen.findByRole('dialog')
    const nameInput = await within(dialog).findByLabelText('Name')
    await user.type(nameInput, 'Nadine Adel')
    await user.type(await within(dialog).findByLabelText('Phone'), '+201000000009')
    await user.type(await within(dialog).findByLabelText('Email'), 'nadine@example.test')
    await user.click(await within(dialog).findByRole('button', { name: 'Create client' }))
    expect(await screen.findByText('Client created')).toBeInTheDocument()
    expect(await screen.findByText('Nadine Adel')).toBeInTheDocument()
  })

  it('creates a client with a custom tag', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Add client' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(await within(dialog).findByLabelText('Name'), 'Nadine Adel')
    await user.type(await within(dialog).findByLabelText('Phone'), '+201000000009')
    await user.type(await within(dialog).findByLabelText('Email'), 'nadine@example.test')
    await user.type(await within(dialog).findByLabelText('Custom tag'), 'Elite Athlete')
    await user.click(within(dialog).getByRole('button', { name: 'Add custom tag' }))
    await user.click(await within(dialog).findByRole('button', { name: 'Create client' }))
    expect(await screen.findByText('Nadine Adel')).toBeInTheDocument()
    expect(await screen.findAllByText('Elite Athlete')).toHaveLength(2)
  })

  it('shows validation errors on an empty form', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Add client' }))
    const dialog = await screen.findByRole('dialog')
    const createButton = within(dialog).getByRole('button', { name: 'Create client' })
    expect(createButton).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Custom tag'), 'temp-tag')
    await user.click(within(dialog).getByRole('button', { name: 'Add custom tag' }))
    expect(createButton).toBeEnabled()
    await user.click(createButton)
    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(screen.getByText('Phone is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
  })

  it('archives a client after confirmation', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Archive Aya Mansour' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Archive Aya Mansour?')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Archive' }))
    expect(await screen.findByText('Aya Mansour archived')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Aya Mansour')).not.toBeInTheDocument())
  })

  it('reactivates an archived client after confirmation', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Archived' }))
    await user.click(await screen.findByRole('button', { name: 'Reactivate Sarah Younes' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Reactivate Sarah Younes?')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Reactivate' }))
    expect(await screen.findByText('Sarah Younes reactivated')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Active' }))
    expect(await screen.findByText('Sarah Younes')).toBeInTheDocument()
  })

  it('filters clients by tags with AND semantics', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Weight Loss' }))
    expect(await screen.findByText('Aya Mansour')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Omar Haddad')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'New Client' }))
    expect(await screen.findByText('Aya Mansour')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Tarek Zaki')).not.toBeInTheDocument())
  })

  it('sorts clients by name ascending then descending', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Name' }))
    await waitFor(() => expect(screen.getAllByRole('row')[1]).toHaveTextContent('Aya Mansour'))
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    await user.click(screen.getByRole('button', { name: 'Name' }))
    await waitFor(() => expect(screen.getAllByRole('row')[1]).toHaveTextContent('Tarek Zaki'))
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('sorts clients by creation date descending', async () => {
    const user = userEvent.setup()
    renderAt('/clients')
    await user.click(await screen.findByRole('button', { name: 'Created' }))
    await user.click(screen.getByRole('button', { name: 'Created' }))
    await waitFor(() => expect(screen.getAllByRole('row')[1]).toHaveTextContent('Tarek Zaki'))
    expect(screen.getByRole('columnheader', { name: 'Created' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('paginates when there are more clients than the page size', async () => {
    const user = userEvent.setup()
    const database = getDatabase()
    for (let index = 0; index < 6; index += 1) {
      database.clients.push({
        id: crypto.randomUUID(),
        coachId: ids['coach-1'],
        name: `Paged Client ${index}`,
        phone: '+201000000010',
        email: `paged${index}@example.test`,
        isActive: true,
        tags: [],
        createdAt: new Date().toISOString(),
      })
    }
    renderAt('/clients')
    expect(await screen.findByText('Paged Client 3')).toBeInTheDocument()
    expect(screen.queryByText('Paged Client 5')).not.toBeInTheDocument()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(await screen.findByText('Paged Client 5')).toBeInTheDocument()
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
  })

  it('prefetches the next page on hover and keyboard focus', async () => {
    const user = userEvent.setup()
    const database = getDatabase()
    for (let index = 0; index < 6; index += 1) {
      database.clients.push({
        id: crypto.randomUUID(),
        coachId: ids['coach-1'],
        name: `Paged Client ${index}`,
        phone: '+201000000012',
        email: `prefetch${index}@example.test`,
        isActive: true,
        tags: [],
        createdAt: new Date().toISOString(),
      })
    }
    const { queryClient } = renderAt('/clients')
    expect(await screen.findByText('Paged Client 3')).toBeInTheDocument()
    const nextPage = screen.getByRole('button', { name: 'Next page' })
    const pageTwoKey = clientKeys.list({
      query: '',
      status: 'active',
      tags: [],
      sort: null,
      page: 2,
      pageSize: 10,
    })

    await user.hover(nextPage)
    await waitFor(() => expect(queryClient.getQueryData(pageTwoKey)).toBeDefined())
    expect(screen.getByText('Paged Client 3')).toBeInTheDocument()

    queryClient.removeQueries({ queryKey: pageTwoKey, exact: true })
    nextPage.focus()
    await waitFor(() =>
      expect(
        queryClient.getQueryData<{ clients: { name: string }[] }>(pageTwoKey)?.clients,
      ).toEqual(expect.arrayContaining([expect.objectContaining({ name: 'Paged Client 5' })])),
    )
  })

  it('keeps rows visible and shows a loading status while fetching the next page', async () => {
    const database = getDatabase()
    for (let index = 0; index < 6; index += 1) {
      database.clients.push({
        id: crypto.randomUUID(),
        coachId: ids['coach-1'],
        name: `Paged Client ${index}`,
        phone: '+201000000013',
        email: `loading${index}@example.test`,
        isActive: true,
        tags: [],
        createdAt: new Date().toISOString(),
      })
    }
    const { queryClient } = renderAt('/clients')
    expect(await screen.findByText('Paged Client 3')).toBeInTheDocument()
    const pageTwoKey = clientKeys.list({
      query: '',
      status: 'active',
      tags: [],
      sort: null,
      page: 2,
      pageSize: 10,
    })
    void queryClient.fetchQuery({
      queryKey: pageTwoKey,
      queryFn: () => new Promise(() => undefined),
    })

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))

    const loadingText = await screen.findByText('Loading clients…')
    expect(loadingText.closest('[role="status"]')).not.toBeNull()
    const oldRow = screen.getByText('Paged Client 3')
    expect(oldRow).toBeInTheDocument()
    expect(oldRow.closest('[aria-busy]')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
  })

  it('clamps the page when archiving empties the last page', async () => {
    const user = userEvent.setup()
    const database = getDatabase()
    for (let index = 0; index < 6; index += 1) {
      database.clients.push({
        id: crypto.randomUUID(),
        coachId: ids['coach-1'],
        name: `Paged Client ${index}`,
        phone: '+201000000011',
        email: `clamp${index}@example.test`,
        isActive: true,
        tags: [],
        createdAt: new Date().toISOString(),
      })
    }
    renderAt('/clients')
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument()

    await user.click(await screen.findByRole('button', { name: 'Archive Paged Client 5' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument()
    expect(screen.getByText('Aya Mansour')).toBeInTheDocument()
  })
})
