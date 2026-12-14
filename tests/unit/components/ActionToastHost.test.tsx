import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { ActionToastHost } from '@/components/ui/ActionToastHost'
import { useActionToastStore } from '@/stores/actionToastStore'

describe('ActionToastHost', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useActionToastStore.getState().clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders a success toast as a polite status item', () => {
    useActionToastStore.setState({
      toasts: [{ id: 'success-1', message: 'Client created', variant: 'success' }],
    })

    render(<ActionToastHost />)

    expect(screen.getByRole('status')).toHaveTextContent('Client created')
  })

  it('renders an error toast as an alert', () => {
    useActionToastStore.setState({
      toasts: [
        {
          id: 'error-1',
          message: 'Something went wrong. Please try again.',
          variant: 'error',
        },
      ],
    })

    render(<ActionToastHost />)

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong. Please try again.')
  })

  it('dismisses a success toast after four seconds', () => {
    useActionToastStore.setState({
      toasts: [{ id: 'success-1', message: 'Client created', variant: 'success' }],
    })

    render(<ActionToastHost />)
    act(() => {
      vi.advanceTimersByTime(4000)
    })

    expect(useActionToastStore.getState().toasts).toHaveLength(0)
  })

  it('keeps an error toast for six seconds', () => {
    useActionToastStore.setState({
      toasts: [{ id: 'error-1', message: 'Something went wrong.', variant: 'error' }],
    })

    render(<ActionToastHost />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(useActionToastStore.getState().toasts).toHaveLength(1)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(useActionToastStore.getState().toasts).toHaveLength(0)
  })
})
