import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Client } from '@/data/types'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { EditClientTagsDialog } from '@/features/clients/components/EditClientTagsDialog'
import { useActionToastStore } from '@/stores/actionToastStore'

function getClient(): Client {
  const client = getDatabase().clients.find((item) => item.id === ids['client-1'])
  if (!client) {
    throw new Error('Fixture client not found')
  }
  return client
}

function renderDialog({
  client = getClient(),
  open = true,
  onClose = vi.fn<() => void>(),
}: {
  client?: Client | null
  open?: boolean
  onClose?: () => void
} = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <EditClientTagsDialog client={client} open={open} onClose={onClose} />
    </QueryClientProvider>,
  )
  return { ...view, onClose, queryClient }
}

describe('EditClientTagsDialog', () => {
  beforeEach(() => {
    resetDatabase()
    useActionToastStore.getState().clear()
  })

  it('renders the client tags and disables saving while nothing changed', async () => {
    renderDialog()

    const selected = await screen.findByRole('button', { name: 'Weight Loss' })
    expect(selected).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Strength' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  })

  it('toggles a tag and saves the new list', async () => {
    const user = userEvent.setup()
    const { onClose } = renderDialog()

    await user.click(await screen.findByRole('button', { name: 'Strength' }))
    expect(screen.getByRole('button', { name: 'Strength' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      const saved = getDatabase().clients.find((item) => item.id === ids['client-1'])
      expect(saved?.tags).toEqual(expect.arrayContaining(['Strength']))
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('discards unsaved tag changes when the dialog reopens', async () => {
    const user = userEvent.setup()
    const client = getClient()
    const { rerender, queryClient, onClose } = renderDialog()

    await user.click(await screen.findByRole('button', { name: 'Strength' }))
    expect(screen.getByRole('button', { name: 'Strength' })).toHaveAttribute('aria-pressed', 'true')

    rerender(
      <QueryClientProvider client={queryClient}>
        <EditClientTagsDialog client={client} open={false} onClose={onClose} />
      </QueryClientProvider>,
    )
    rerender(
      <QueryClientProvider client={queryClient}>
        <EditClientTagsDialog client={client} open onClose={onClose} />
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('button', { name: 'Strength' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  })

  it('renders nothing when there is no client', () => {
    const { container } = renderDialog({ client: null })
    expect(container).toBeEmptyDOMElement()
  })
})
