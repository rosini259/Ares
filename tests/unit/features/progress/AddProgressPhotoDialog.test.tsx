import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ProgressPhoto } from '@/data/types'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { AddProgressPhotoDialog } from '@/features/progress/components/AddProgressPhotoDialog'
import { useActionToastStore } from '@/stores/actionToastStore'

function getPhoto(): ProgressPhoto {
  const photo = getDatabase().progressPhotos.find((item) => item.id === ids['photo-1'])
  if (!photo) {
    throw new Error('Fixture photo not found')
  }
  return photo
}

function renderDialog({
  photo = null,
  open = true,
  onClose = vi.fn<() => void>(),
}: {
  photo?: ProgressPhoto | null
  open?: boolean
  onClose?: () => void
} = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <AddProgressPhotoDialog
        clientId={ids['client-1']}
        open={open}
        onClose={onClose}
        photo={photo}
      />
    </QueryClientProvider>,
  )
  return { ...view, onClose, queryClient }
}

describe('AddProgressPhotoDialog', () => {
  beforeEach(() => {
    resetDatabase()
    useActionToastStore.getState().clear()
  })

  it('requires an image and a date before saving a new photo', async () => {
    const user = userEvent.setup()
    const { onClose } = renderDialog()

    await user.click(screen.getByRole('button', { name: 'Add photo' }))

    expect(await screen.findByText('Image is required')).toBeInTheDocument()
    expect(screen.getByText('Date is required')).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('prefills the form when editing and saves the new notes', async () => {
    const user = userEvent.setup()
    const photo = getPhoto()
    const { onClose } = renderDialog({ photo })

    expect(screen.getByAltText('Progress preview')).toHaveAttribute(
      'src',
      '/fixtures/photos/aya-1.jpg',
    )
    const notes = screen.getByLabelText('Notes (optional)')
    expect(notes).toHaveValue('Front')

    await user.clear(notes)
    await user.type(notes, 'Updated')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      const saved = getDatabase().progressPhotos.find((item) => item.id === photo.id)
      expect(saved?.notes).toBe('Updated')
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('resets unsaved edits when the dialog reopens', async () => {
    const user = userEvent.setup()
    const photo = getPhoto()
    const { rerender, queryClient, onClose } = renderDialog({ photo })

    const notes = screen.getByLabelText('Notes (optional)')
    await user.clear(notes)
    await user.type(notes, 'Unsaved edit')

    rerender(
      <QueryClientProvider client={queryClient}>
        <AddProgressPhotoDialog
          clientId={ids['client-1']}
          open={false}
          onClose={onClose}
          photo={photo}
        />
      </QueryClientProvider>,
    )
    rerender(
      <QueryClientProvider client={queryClient}>
        <AddProgressPhotoDialog clientId={ids['client-1']} open onClose={onClose} photo={photo} />
      </QueryClientProvider>,
    )

    expect(screen.getByLabelText('Notes (optional)')).toHaveValue('Front')
  })

  it('deletes the photo after the confirmation step', async () => {
    const user = userEvent.setup()
    const photo = getPhoto()
    const { onClose } = renderDialog({ photo })

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const confirm = await screen.findByRole('alertdialog')
    await user.click(within(confirm).getByRole('button', { name: 'Delete' }))

    await waitFor(() => {
      expect(getDatabase().progressPhotos.some((item) => item.id === photo.id)).toBe(false)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
