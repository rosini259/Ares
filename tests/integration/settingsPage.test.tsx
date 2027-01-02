import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { getCurrentCoach, setToastPopupsEnabled } from '@/data/coach'
import { MAX_IMAGE_FILE_BYTES } from '@/lib/imageFile'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUiStore } from '@/stores/uiStore'

const SEEDED_POPUP_TEXT = "Karim Nour's package expired"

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

describe('Settings page', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('shows the coach profile, tier badge and toast preference', async () => {
    renderAt('/settings')

    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: 'Profile' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Subscription' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Toast preferences' })).toBeInTheDocument()

    expect(screen.getByLabelText('Name')).toHaveValue('Coach Maya')
    expect(screen.getByLabelText('Email')).toHaveValue('maya@ares.test')
    expect(screen.getByLabelText('Bio')).toHaveValue(
      'Strength and conditioning specialist with 8 years of experience.',
    )
    expect(screen.getByText('pro')).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Show toast popups' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  })

  it('saves profile edits and shows an action toast', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { level: 2, name: 'Profile' })

    await user.clear(screen.getByLabelText('Name'))
    await user.type(screen.getByLabelText('Name'), 'Coach Mina')
    await user.clear(screen.getByLabelText('Email'))
    await user.type(screen.getByLabelText('Email'), 'mina@ares.test')
    await user.clear(screen.getByLabelText('Bio'))
    await user.type(screen.getByLabelText('Bio'), 'Nutrition coach.')

    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Profile updated')).toBeInTheDocument()
    expect(getCurrentCoach().name).toBe('Coach Mina')
    expect(getCurrentCoach().email).toBe('mina@ares.test')
    expect(getCurrentCoach().bio).toBe('Nutrition coach.')
  })

  it('rejects a bio longer than 500 characters', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { level: 2, name: 'Profile' })

    fireEvent.change(screen.getByLabelText('Bio'), { target: { value: 'a'.repeat(501) } })
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Bio must be 500 characters or fewer')).toBeInTheDocument()
    expect(getCurrentCoach().bio).toBe(
      'Strength and conditioning specialist with 8 years of experience.',
    )
  })

  it('uploads a profile photo, previews it and saves it', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { level: 2, name: 'Profile' })

    expect(screen.getByRole('button', { name: 'Add photo' })).toBeInTheDocument()
    await user.upload(
      screen.getByLabelText('Profile photo file'),
      new File(['avatar'], 'avatar.png', { type: 'image/png' }),
    )

    expect(await screen.findByRole('img', { name: 'Coach Maya' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Change photo' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'View Coach Maya profile photo' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Profile photo' })).toBeInTheDocument()
    expect(within(dialog).getByRole('img', { name: 'Coach Maya' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText('Profile updated')
    expect(getCurrentCoach().photoUrl?.startsWith('data:image/png')).toBe(true)
  })

  it('rejects a non-image profile photo file', async () => {
    const user = userEvent.setup({ applyAccept: false })
    renderAt('/settings')
    await screen.findByRole('heading', { level: 2, name: 'Profile' })

    await user.upload(
      screen.getByLabelText('Profile photo file'),
      new File(['notes'], 'notes.txt', { type: 'text/plain' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent('Please select an image file.')
    expect(screen.getByLabelText('Profile photo file')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: 'Add photo' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Coach Maya' })).not.toBeInTheDocument()
    expect(getCurrentCoach().photoUrl).toBeUndefined()
  })

  it('rejects an oversized profile photo file', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { level: 2, name: 'Profile' })

    const oversizedFile = new File(['x'], 'large.png', { type: 'image/png' })
    Object.defineProperty(oversizedFile, 'size', { value: MAX_IMAGE_FILE_BYTES + 1 })
    await user.upload(screen.getByLabelText('Profile photo file'), oversizedFile)

    expect(await screen.findByRole('alert')).toHaveTextContent('Image must be smaller than 8MB.')
    expect(screen.getByRole('button', { name: 'Add photo' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Coach Maya' })).not.toBeInTheDocument()
    expect(getCurrentCoach().photoUrl).toBeUndefined()
  })

  it('deletes the profile photo', async () => {
    const user = userEvent.setup()
    const coach = getDatabase().coaches[0]
    if (!coach) {
      throw new Error('Seed coach is missing')
    }
    coach.photoUrl = 'data:image/png;base64,abc'
    renderAt('/settings')

    expect(await screen.findByRole('img', { name: 'Coach Maya' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Change photo' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete photo' }))
    expect(screen.getByRole('button', { name: 'Add photo' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await screen.findByText('Profile updated')
    expect(getCurrentCoach().photoUrl).toBeUndefined()
  })

  it('turns toast popups off from the switch', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { level: 2, name: 'Profile' })

    await user.click(screen.getByRole('switch', { name: 'Show toast popups' }))

    expect(await screen.findByText('Toast popups turned off')).toBeInTheDocument()
    expect(getCurrentCoach().toastPopupsEnabled).toBe(false)
    expect(screen.getByRole('switch', { name: 'Show toast popups' })).not.toBeChecked()
  })

  it('hides visible popups immediately when they are turned off', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { name: 'Settings' })
    await user.click(screen.getByRole('button', { name: /^Notifications/ }))

    const panel = screen.getByRole('region', { name: 'Toast notifications' })
    expect(await within(panel).findByText(SEEDED_POPUP_TEXT)).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: 'Show toast popups' }))

    await waitFor(() => {
      expect(screen.queryByText(SEEDED_POPUP_TEXT)).not.toBeInTheDocument()
    })
  })

  it('hides popups when the preference is off', async () => {
    setToastPopupsEnabled(ids['coach-1'], false)
    renderAt('/')

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText(SEEDED_POPUP_TEXT)).not.toBeInTheDocument()
    })
  })

  it('shows popups when the preference is on', async () => {
    const user = userEvent.setup()
    renderAt('/')

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Notifications/ }))
    const panel = screen.getByRole('region', { name: 'Toast notifications' })
    expect(await within(panel).findByText(SEEDED_POPUP_TEXT)).toBeInTheDocument()
  })

  it('switches the interface to Arabic, persists the choice and mirrors the document', async () => {
    const user = userEvent.setup()
    renderAt('/settings')
    await screen.findByRole('heading', { name: 'Settings' })

    await user.click(await screen.findByRole('button', { name: 'العربية' }))

    expect(await screen.findByRole('heading', { name: 'الإعدادات' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'اللغة' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(window.localStorage.getItem('ares-language')).toBe('ar')

    await user.click(screen.getByRole('button', { name: 'English' }))
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(window.localStorage.getItem('ares-language')).toBe('en')
  })

  it('keeps every notification on the Notifications page when popups are off', async () => {
    setToastPopupsEnabled(ids['coach-1'], false)
    renderAt('/notifications')

    const list = await screen.findByRole('list', { name: 'Notifications' })
    expect(within(list).getByText(SEEDED_POPUP_TEXT)).toBeInTheDocument()
  })
})
