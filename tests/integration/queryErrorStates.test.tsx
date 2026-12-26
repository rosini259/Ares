import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { ids, resetDatabase } from '@/data/fixtures'
import { useUiStore } from '@/stores/uiStore'

const failures = vi.hoisted(() => ({ clients: false, photos: false }))

vi.mock('@/data/clients', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/clients')>()
  return {
    ...actual,
    getClients: (...args: Parameters<typeof actual.getClients>) => {
      if (failures.clients) {
        throw new Error('clients unavailable')
      }
      return actual.getClients(...args)
    },
  }
})

vi.mock('@/data/progress', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/progress')>()
  return {
    ...actual,
    getProgressPhotos: (...args: Parameters<typeof actual.getProgressPhotos>) => {
      if (failures.photos) {
        throw new Error('photos unavailable')
      }
      return actual.getProgressPhotos(...args)
    },
  }
})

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

describe('Query error states', () => {
  beforeEach(() => {
    resetDatabase()
    failures.clients = false
    failures.photos = false
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    document.documentElement.classList.remove('dark')
  })

  it('shows a Home error with a retry that recovers when the query succeeds again', async () => {
    failures.clients = true
    const user = userEvent.setup()
    renderAt('/')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("Couldn't load your dashboard. Please try again.")
    failures.clients = false
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Active clients')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows a progress photos error and reloads after retry', async () => {
    failures.photos = true
    const user = userEvent.setup()
    renderAt(`/clients/${ids['client-1']}`)
    await user.click(await screen.findByRole('button', { name: 'Progress' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("Couldn't load progress photos. Please try again.")
    failures.photos = false
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Progress photos' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
