import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { IntentLink } from '@/components/shared/IntentLink'

function createLinkHarness() {
  const rootRoute = createRootRoute({ component: () => <Outlet /> })
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => <IntentLink to="/notifications">Go to target</IntentLink>,
  })
  const targetRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/notifications',
    component: () => <p>Target page</p>,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute, targetRoute]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  return router
}

async function renderLink(): Promise<{
  link: HTMLElement
  preloadSpy: ReturnType<typeof vi.spyOn>
}> {
  const router = createLinkHarness()
  const link = await screen.findByRole('link', { name: 'Go to target' })
  const preloadSpy = vi.spyOn(router, 'preloadRoute').mockResolvedValue(undefined)
  return { link, preloadSpy }
}

describe('IntentLink', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('preloads the route 50 ms after mouse enter and cancels on mouse leave', async () => {
    const { link, preloadSpy } = await renderLink()
    vi.useFakeTimers()

    fireEvent.mouseEnter(link)
    act(() => {
      vi.advanceTimersByTime(49)
    })
    expect(preloadSpy).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(preloadSpy).toHaveBeenCalledWith(expect.objectContaining({ to: '/notifications' }))

    preloadSpy.mockClear()
    fireEvent.mouseEnter(link)
    act(() => {
      vi.advanceTimersByTime(40)
    })
    fireEvent.mouseLeave(link)
    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(preloadSpy).not.toHaveBeenCalled()
  })

  it('preloads the route 300 ms after keyboard focus and cancels on blur', async () => {
    const { link, preloadSpy } = await renderLink()
    vi.useFakeTimers()

    fireEvent.focus(link)
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(preloadSpy).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(preloadSpy).toHaveBeenCalledWith(expect.objectContaining({ to: '/notifications' }))

    preloadSpy.mockClear()
    fireEvent.focus(link)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    fireEvent.blur(link)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(preloadSpy).not.toHaveBeenCalled()
  })
})
