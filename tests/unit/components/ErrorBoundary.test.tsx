import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the fallback when a child throws', async () => {
    function AlwaysThrows(): ReactElement {
      throw new Error('boom')
    }

    render(
      <ErrorBoundary fallback={() => <p>Fallback content</p>}>
        <AlwaysThrows />
      </ErrorBoundary>,
    )

    expect(await screen.findByText('Fallback content')).toBeInTheDocument()
  })

  it('recovers when the reset callback is called', async () => {
    const user = userEvent.setup()
    let shouldThrow = true

    function MaybeThrows(): ReactElement {
      if (shouldThrow) {
        throw new Error('boom')
      }
      return <p>Recovered content</p>
    }

    render(
      <ErrorBoundary
        fallback={(_error, reset) => (
          <button
            type="button"
            onClick={() => {
              shouldThrow = false
              reset()
            }}
          >
            Try again
          </button>
        )}
      >
        <MaybeThrows />
      </ErrorBoundary>,
    )

    await user.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(screen.getByText('Recovered content')).toBeInTheDocument()
  })

  it('clears the error when the reset key changes', async () => {
    let shouldThrow = true

    function MaybeThrows(): ReactElement {
      if (shouldThrow) {
        throw new Error('boom')
      }
      return <p>Recovered content</p>
    }

    const { rerender } = render(
      <ErrorBoundary resetKey="/a" fallback={() => <p>Fallback content</p>}>
        <MaybeThrows />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Fallback content')).toBeInTheDocument()

    shouldThrow = false
    rerender(
      <ErrorBoundary resetKey="/b" fallback={() => <p>Fallback content</p>}>
        <MaybeThrows />
      </ErrorBoundary>,
    )

    expect(await screen.findByText('Recovered content')).toBeInTheDocument()
  })
})
