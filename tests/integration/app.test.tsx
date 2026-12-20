import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { resetDatabase } from '@/data/fixtures'
import { useUiStore } from '@/stores/uiStore'

function renderApp(initialEntries: string[] = ['/']) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries }),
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

describe('App shell', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    document.documentElement.classList.remove('dark')
    window.localStorage.clear()
  })

  it('renders the sidebar navigation and the home page', async () => {
    renderApp()
    expect(await screen.findByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument()
  })

  it('navigates to the clients page via the sidebar', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('link', { name: 'Clients' }))
    expect(await screen.findByRole('heading', { name: 'Clients' })).toBeInTheDocument()
  })

  it('navigates to the notifications page via the sidebar', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('link', { name: 'Notifications' }))
    expect(await screen.findByRole('heading', { name: 'Notifications' })).toBeInTheDocument()
  })

  it('opens and closes the mobile navigation drawer', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('button', { name: 'Open navigation' }))
    expect(await screen.findByRole('dialog', { name: 'Ares Coach App' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close navigation' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('toggles dark mode and persists the choice', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('button', { name: 'Switch to dark mode' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(window.localStorage.getItem('ares-theme')).toBe('dark')
    expect(await screen.findByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })

  it('opens the toast panel from the top bar bell and closes it with Escape', async () => {
    const user = userEvent.setup()
    renderApp()
    const bell = await screen.findByRole('button', { name: 'Notifications, 5 active' })
    expect(bell).toHaveAttribute('aria-expanded', 'false')

    await user.click(bell)
    expect(bell).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'Toast notifications' })).not.toHaveAttribute('inert')

    await user.keyboard('{Escape}')
    expect(bell).toHaveAttribute('aria-expanded', 'false')
    expect(bell).toHaveFocus()
  })

  it('renders the not found screen for an unknown path', async () => {
    renderApp(['/does-not-exist'])
    const heading = await screen.findByRole('heading', { name: 'Page not found' })
    expect(heading).toBeInTheDocument()
    expect(heading).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Go to Home' })).toBeInTheDocument()
  })
})
