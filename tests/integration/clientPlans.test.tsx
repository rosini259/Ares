import { beforeEach, describe, expect, it } from 'vitest'
import { StrictMode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUiStore } from '@/stores/uiStore'
import { firstItem, requireValue } from '../helpers/collections'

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

async function renderPlansTab(path: string) {
  const user = userEvent.setup()
  renderAt(path)
  await user.click(await screen.findByRole('button', { name: 'Plans' }))
  return user
}

function renderPlansTabStrict(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
}

describe('Client page plans section', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('shows the client plans', async () => {
    await renderPlansTab(`/clients/${ids['client-1']}`)
    expect(await screen.findAllByText('Full Body Foundation')).not.toHaveLength(0)
    expect(screen.getAllByText('Cutting Nutrition')).not.toHaveLength(0)
  })

  it('shows the plan type and sub-type badges', async () => {
    await renderPlansTab(`/clients/${ids['client-2']}`)
    expect(await screen.findAllByText('Hypertrophy Split')).not.toHaveLength(0)
    expect(screen.getByText('push — ppl')).toBeInTheDocument()
  })

  it('saves changes to the current plan in place', async () => {
    const user = await renderPlansTab(`/clients/${ids['client-1']}`)
    await user.click(await screen.findByRole('button', { name: 'Edit Full Body Foundation' }))
    const editDialog = await screen.findByRole('dialog')
    const firstName = firstItem(await within(editDialog).findAllByLabelText('Exercise name'))
    await user.clear(firstName)
    await user.type(firstName, 'Front Squat')
    await user.click(await within(editDialog).findByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Plan updated')).toBeInTheDocument()
    const plan1 = getDatabase().plans.find((plan) => plan.id === ids['plan-1'])
    expect(plan1?.content).toEqual({
      exercises: [
        {
          id: '9f3a1000-0000-4000-8000-000000000001',
          name: 'Front Squat',
          targetSets: 4,
          targetReps: 8,
        },
        {
          id: '9f3a1000-0000-4000-8000-000000000002',
          name: 'Bench Press',
          targetSets: 4,
          targetReps: 10,
        },
        {
          id: '9f3a1000-0000-4000-8000-000000000003',
          name: 'Bent Over Row',
          targetSets: 3,
          targetReps: 10,
        },
      ],
    })
  })

  it('renames a plan when editing it', async () => {
    const user = await renderPlansTab(`/clients/${ids['client-2']}`)
    await user.click(await screen.findByRole('button', { name: 'Edit Hypertrophy Split' }))
    const editDialog = await screen.findByRole('dialog')
    const titleInput = within(editDialog).getByLabelText('Title')
    await user.clear(titleInput)
    await user.type(titleInput, 'Hypertrophy Deluxe')
    const firstName = firstItem(await within(editDialog).findAllByLabelText('Exercise name'))
    await user.type(firstName, 'Foo')
    await user.click(await within(editDialog).findByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Hypertrophy Deluxe')).toBeInTheDocument()
    const updated = getDatabase().plans.find((plan) => plan.id === ids['plan-3'])
    expect(updated?.title).toBe('Hypertrophy Deluxe')
  })

  it('disables saving when nothing changed', async () => {
    const user = await renderPlansTab(`/clients/${ids['client-2']}`)
    await user.click(await screen.findByRole('button', { name: 'Edit Hypertrophy Split' }))
    const editDialog = await screen.findByRole('dialog')
    await waitFor(() => {
      expect(within(editDialog).getByRole('button', { name: 'Save changes' })).toBeDisabled()
    })
  })

  it('keeps Save changes disabled on a dirty-prone plan under StrictMode', async () => {
    renderPlansTabStrict(`/clients/${ids['client-2']}`)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Plans' }))
    await user.click(await screen.findByRole('button', { name: 'Edit Hypertrophy Split' }))
    const editDialog = await screen.findByRole('dialog')
    const saveButton = within(editDialog).getByRole('button', { name: 'Save changes' })
    await waitFor(() => {
      expect(saveButton).toBeDisabled()
    })
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(saveButton).toBeDisabled()
  })

  it('enables saving after editing only an intensity field', async () => {
    const user = await renderPlansTab(`/clients/${ids['client-2']}`)
    await user.click(await screen.findByRole('button', { name: 'Edit Hypertrophy Split' }))
    const editDialog = await screen.findByRole('dialog')
    const saveButton = within(editDialog).getByRole('button', { name: 'Save changes' })
    await waitFor(() => {
      expect(saveButton).toBeDisabled()
    })
    const rpe = firstItem(await within(editDialog).findAllByLabelText('RPE'))
    await user.type(rpe, '8')
    await waitFor(() => {
      expect(saveButton).toBeEnabled()
    })
    await user.click(saveButton)
    expect(await screen.findByText('Plan updated')).toBeInTheDocument()
    const updated = getDatabase().plans.find((plan) => plan.id === ids['plan-3'])
    expect(updated?.type).toBe('workout')
    if (updated && 'exercises' in updated.content) {
      const firstExercise = requireValue(updated.content.exercises[0])
      if ('intensity' in firstExercise) {
        expect(firstExercise.intensity).toEqual({ rpe: 8 })
      }
    }
  })

  it('deletes an assigned plan after confirmation', async () => {
    const user = await renderPlansTab(`/clients/${ids['client-1']}`)
    await user.click(await screen.findByRole('button', { name: 'Delete Full Body Foundation' }))
    const confirmDialog = await screen.findByRole('alertdialog')
    expect(within(confirmDialog).getByText('Delete "Full Body Foundation"?')).toBeInTheDocument()
    expect(
      within(confirmDialog).getByText(
        'This deletes the plan assigned to this client. Its existing check-ins are kept.',
      ),
    ).toBeInTheDocument()
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete plan' }))
    expect(await screen.findByText('Full Body Foundation deleted')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText('Full Body Foundation')).not.toBeInTheDocument()
    })
    expect(getDatabase().plans.some((plan) => plan.id === ids['plan-1'])).toBe(false)
    const keptCheckIns = getDatabase().checkIns.filter(
      (checkIn) => checkIn.clientId === ids['client-1'] && checkIn.planId === ids['plan-1'],
    )
    expect(keptCheckIns.length).toBeGreaterThan(0)
  })

  it('does not reveal plans for a foreign coach client', async () => {
    getDatabase().clients.push({
      id: '00000000-0000-4000-8000-00000000bbbb',
      coachId: '11111111-1111-4111-8111-111111111111',
      name: 'Another Coach Client',
      phone: '+201000000009',
      email: 'other@example.test',
      isActive: true,
      tags: [],
      createdAt: new Date().toISOString(),
    })
    renderAt('/clients/00000000-0000-4000-8000-00000000bbbb')
    expect(await screen.findByText('Client not found.')).toBeInTheDocument()
  })
})
