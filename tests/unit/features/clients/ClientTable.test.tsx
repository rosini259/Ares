import { describe, expect, it, vi } from 'vitest'
import type { ComponentProps } from 'react'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Client } from '@/data/types'
import { ClientTable } from '@/features/clients/components/ClientTable'

function makeClient(id: string, overrides: Partial<Client> = {}): Client {
  return {
    id,
    coachId: 'coach-1',
    name: `Client ${id}`,
    phone: '+201000000001',
    email: 'test@example.test',
    isActive: true,
    tags: ['VIP'],
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

type ClientTableProps = ComponentProps<typeof ClientTable>

function renderTable(props: ClientTableProps) {
  const rootRoute = createRootRoute()
  const testRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/test',
    component: () => <ClientTable {...props} />,
  })
  const clientDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/clients/$clientId',
    component: () => null,
  })
  const routeTree = rootRoute.addChildren([testRoute, clientDetailRoute])
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ['/test'] }),
  })
  return render(<RouterProvider router={router} />)
}

function tableProps(overrides: Partial<ClientTableProps> = {}): ClientTableProps {
  return {
    clients: [],
    isPending: false,
    isError: false,
    hasFilters: false,
    sort: null,
    onSortChange: () => {},
    onRetry: () => {},
    onArchive: () => {},
    onReactivate: () => {},
    ...overrides,
  }
}

describe('ClientTable', () => {
  it('renders client rows with name, tags, and status', async () => {
    renderTable(tableProps({ clients: [makeClient('1')] }))
    expect(await screen.findByRole('link', { name: 'Client 1' })).toHaveAttribute(
      'href',
      '/clients/1',
    )
    expect(screen.getByText('VIP')).toBeInTheDocument()
    expect(screen.getByText('test@example.test')).toBeInTheDocument()
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('renders an archived badge for archived clients', async () => {
    renderTable(tableProps({ clients: [makeClient('1', { isActive: false })] }))
    expect(await screen.findByText('Archived')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Archive Client 1' })).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Reactivate Client 1' })).toBeInTheDocument()
  })

  it('renders skeleton rows while loading', async () => {
    renderTable(tableProps({ clients: [], isPending: true }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(6)
  })

  it('shows a plain empty message when there are no clients and no filters', async () => {
    renderTable(tableProps())
    expect(await screen.findByText('You have no clients yet.')).toBeInTheDocument()
  })

  it('shows a filtered empty message when filters are active', async () => {
    renderTable(tableProps({ hasFilters: true }))
    expect(await screen.findByText('No clients match your current filters.')).toBeInTheDocument()
  })

  it('shows an error message and retries on demand', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    renderTable(tableProps({ isError: true, onRetry }))
    expect(await screen.findByText("Couldn't load clients. Please try again.")).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('calls onArchive for an active client', async () => {
    const user = userEvent.setup()
    const onArchive = vi.fn()
    renderTable(tableProps({ clients: [makeClient('1')], onArchive }))
    await user.click(await screen.findByRole('button', { name: 'Archive Client 1' }))
    expect(onArchive).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }))
  })

  it('calls onReactivate for an archived client', async () => {
    const onReactivate = vi.fn()
    renderTable(tableProps({ clients: [makeClient('1', { isActive: false })], onReactivate }))
    await userEvent
      .setup()
      .click(await screen.findByRole('button', { name: 'Reactivate Client 1' }))
    expect(onReactivate).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }))
  })

  it('exposes sortable Name and Created headers', async () => {
    renderTable(tableProps({ clients: [makeClient('1')] }))
    expect(await screen.findByRole('button', { name: 'Name' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Created' })).toBeInTheDocument()
  })

  it('reports an ascending sort through onSortChange', async () => {
    const onSortChange = vi.fn()
    renderTable(tableProps({ clients: [makeClient('1')], onSortChange }))
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Name' }))
    expect(onSortChange).toHaveBeenCalledWith({ field: 'name', direction: 'asc' })
  })

  it('applies aria-sort and cycles to descending when active', async () => {
    const onSortChange = vi.fn()
    const user = userEvent.setup()
    renderTable(
      tableProps({
        clients: [makeClient('1')],
        sort: { field: 'name', direction: 'asc' },
        onSortChange,
      }),
    )
    expect(await screen.findByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    await user.click(screen.getByRole('button', { name: 'Name' }))
    expect(onSortChange).toHaveBeenCalledWith({ field: 'name', direction: 'desc' })
  })
})
