import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { markCheckInReviewed } from '@/data/checkIns'
import { deletePlan } from '@/data/plans'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUiStore } from '@/stores/uiStore'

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

async function openClientTab(tabName: string) {
  renderAt(`/clients/${ids['client-1']}`)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: tabName }))
  return user
}

describe('Check-ins', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('shows check-in history grouped per plan on the client Check-ins tab', async () => {
    await openClientTab('Check-ins')
    expect(await screen.findByText(/Strong session, form good on squats./)).toBeInTheDocument()
    const cards = screen.getAllByText('Full Body Foundation')
    expect(cards.length).toBeGreaterThan(0)
    expect(screen.getAllByText('Cutting Nutrition').length).toBeGreaterThan(0)
  })

  it('keeps the check-ins of a deleted plan on the client Check-ins tab', async () => {
    deletePlan(ids['plan-1'])
    await openClientTab('Check-ins')
    expect(await screen.findByText('Deleted plan')).toBeInTheDocument()
    expect(screen.getAllByText('(deleted)').length).toBeGreaterThan(0)
    expect(screen.queryByText('Full Body Foundation')).not.toBeInTheDocument()
    expect(screen.getAllByText('Cutting Nutrition').length).toBeGreaterThan(0)
  })

  it('keeps a client card in the inbox when its plans were deleted', async () => {
    deletePlan(ids['plan-1'])
    deletePlan(ids['plan-2'])
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    expect(card).not.toBeNull()
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/4 check-ins/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: /^Workout/ }))
    await user.click(within(dialog).getByRole('button', { name: /^Nutrition/ }))
    expect(within(dialog).getAllByText('(deleted)')).toHaveLength(4)
  })

  it('reviews a client check-in from the client Check-ins tab via the modal', async () => {
    const user = await openClientTab('Check-ins')
    await user.click(await screen.findByRole('button', { name: /Review check-ins/ }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Mark as reviewed' }))
    await waitFor(() => {
      expect(getDatabase().checkIns.find((c) => c.id === ids['checkin-3'])?.reviewed).toBe(true)
    })
  })

  it('opens the check-in review modal from a check-in card on the client page', async () => {
    const user = await openClientTab('Check-ins')
    const card = (await screen.findByText('Strong session, form good on squats.')).closest('button')
    expect(card).not.toBeNull()
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/4 check-ins · 6 changes/)).toBeInTheDocument()
  })

  it('shows client cards with status and changed-item counts on the inbox page', async () => {
    renderAt('/check-ins')
    expect(await screen.findByText('Aya Mansour')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Clients' })).toBeInTheDocument()
    expect(screen.getAllByText('Submitted').length).toBeGreaterThan(0)
    expect(screen.getAllByText('6 items changed')).toHaveLength(2)
    expect(screen.getByText('Omar Haddad')).toBeInTheDocument()
  })

  it('filters the inbox by submitted and reviewed status', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const submittedButton = await screen.findByRole('button', { name: 'Submitted' })
    await user.click(submittedButton)
    expect(screen.getByText('Aya Mansour')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reviewed' }))
    expect(await screen.findByText(/No reviewed check-ins in this filter/)).toBeInTheDocument()
  })

  it('shows a client card as only Reviewed once all its check-ins are reviewed', async () => {
    markCheckInReviewed(ids['checkin-11'])
    const user = userEvent.setup()
    renderAt('/check-ins')
    await user.click(await screen.findByRole('button', { name: 'Reviewed' }))
    expect(await screen.findByText('Hany Farouk')).toBeInTheDocument()
    expect(screen.queryByText('Aya Mansour')).not.toBeInTheDocument()
  })

  it('groups changes by plan type in the review modal, collapsed by default', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    expect(card).not.toBeNull()
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/4 check-ins · 6 changes/)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: /^Workout/ })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: /^Nutrition/ })).toBeInTheDocument()
    expect(within(dialog).queryByText('+2 reps · 62.5 kg')).not.toBeInTheDocument()
  })

  it('expands a plan-type category to show delta-only changes', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')

    await user.click(within(dialog).getByRole('button', { name: /^Workout/ }))
    expect(await within(dialog).findByText('+1 set · +2 reps · 45 kg')).toBeInTheDocument()
    expect(within(dialog).getByText('Note: Felt good, went heavier')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /^Nutrition/ }))
    expect(await within(dialog).findByText('+150 kcal · -5 P · +15 C · +2 F')).toBeInTheDocument()
    expect(within(dialog).getByText('Note: Extra rice')).toBeInTheDocument()
  })

  it('marks all pending check-ins reviewed from the modal', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Mark as reviewed' }))
    expect(await screen.findByText('Check-ins marked as reviewed')).toBeInTheDocument()
    await waitFor(() => {
      const clientCheckIns = getDatabase().checkIns.filter((c) => c.clientId === ids['client-1'])
      expect(clientCheckIns.every((c) => c.reviewed)).toBe(true)
    })
  })

  it('saves a coach note on a change in the review modal', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: /^Workout/ }))
    const textarea = await within(dialog).findByRole('textbox', {
      name: 'Coach note on Bench Press',
    })
    await user.type(textarea, 'Watch the knee tracking')
    const editorRow = textarea.parentElement
    await user.click(within(editorRow as HTMLElement).getByRole('button', { name: 'Save' }))
    await waitFor(() => {
      const checkIn = getDatabase().checkIns.find((c) => c.id === ids['checkin-2'])
      expect(
        checkIn?.workoutLog?.exercises.some(
          (entry) =>
            entry.planExerciseId === '9f3a1000-0000-4000-8000-000000000002' &&
            entry.coachNote === 'Watch the knee tracking',
        ),
      ).toBe(true)
    })
    expect(await within(dialog).findByText('Coach note (saved)')).toBeInTheDocument()
  })

  it('shows changes compared to the previous session when available', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Vs previous' }))
    await user.click(within(dialog).getByRole('button', { name: /^Workout/ }))
    expect(await within(dialog).findByText('-2 reps · +2.5 kg')).toBeInTheDocument()
  })

  it('shows a placeholder action when messaging a client from the modal', async () => {
    const user = userEvent.setup()
    renderAt('/check-ins')
    const card = (await screen.findByText('Aya Mansour')).closest('button')
    await user.click(card!)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Message Aya Mansour' }))
    expect(
      await screen.findByText('Messaging Aya Mansour is coming in Release 2'),
    ).toBeInTheDocument()
  })
})
