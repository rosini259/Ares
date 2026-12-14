import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouteError } from '@/components/shared/RouteError'

function BrokenPage(): ReactElement {
  throw new Error('boom')
}

function HomePage(): ReactElement {
  return <p>Home page content</p>
}

function renderBrokenApp(): void {
  const rootRoute = createRootRoute({ component: () => <Outlet /> })
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: HomePage,
  })
  const brokenRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/broken',
    component: BrokenPage,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, brokenRoute]),
    defaultErrorComponent: RouteError,
    history: createMemoryHistory({ initialEntries: ['/broken'] }),
  })

  render(<RouterProvider router={router} />)
}

describe('RouteError', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the error screen when a page throws', async () => {
    renderBrokenApp()
    const heading = await screen.findByRole('heading', { name: 'Something went wrong' })
    expect(heading).toBeInTheDocument()
    expect(heading).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('returns to the home page from the error screen', async () => {
    const user = userEvent.setup()
    renderBrokenApp()

    await user.click(await screen.findByRole('link', { name: 'Go to Home' }))

    expect(await screen.findByText('Home page content')).toBeInTheDocument()
  })
})
