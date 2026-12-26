import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routeTree } from '@/routeTree.gen'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUiStore } from '@/stores/uiStore'
import { firstOfNextMonth, futureDate, toDateInputValue } from '../helpers/checkpointDates'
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

describe('Plan Builder page', () => {
  beforeEach(() => {
    resetDatabase()
    useUiStore.setState({ sidebarOpen: false, theme: 'light' })
    useActionToastStore.getState().clear()
    document.documentElement.classList.remove('dark')
  })

  it('lists the seeded templates', async () => {
    renderAt('/plan-builder')
    expect(await screen.findByRole('heading', { name: 'Plan Builder' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Your plans' })).toBeInTheDocument()
    expect(await screen.findByText('Full Body Foundation')).toBeInTheDocument()
    expect(screen.getByText('Balanced Nutrition Base')).toBeInTheDocument()
    expect(screen.getByText('Cardio Base')).toBeInTheDocument()
  })

  it('creates a workout template via the dialog', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    await user.click(await screen.findByRole('button', { name: 'New plan' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(await within(dialog).findByLabelText('Title'), 'PPL Split')
    await user.type(await within(dialog).findByLabelText('Exercise name'), 'Barbell Squat')
    await user.click(await within(dialog).findByRole('button', { name: 'Create plan' }))
    expect(await screen.findByText('Plan created')).toBeInTheDocument()
    expect(await screen.findByText('PPL Split')).toBeInTheDocument()
  })

  it('creates a nutrition template after switching the plan type', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    await user.click(await screen.findByRole('button', { name: 'New plan' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(await within(dialog).findByLabelText('Title'), 'Cut Guide')
    await user.click(within(dialog).getByRole('button', { name: 'Nutrition' }))
    const calories = await within(dialog).findByLabelText('Target calories')
    await user.clear(calories)
    await user.type(calories, '1800')
    await user.type(await within(dialog).findByLabelText('Meal name'), 'Breakfast')
    await user.type(await within(dialog).findByLabelText('Meal 1 food item 1'), '2 eggs')
    const mealCalories = await within(dialog).findByLabelText('Kcal')
    await user.clear(mealCalories)
    await user.type(mealCalories, '1800')
    const mealProtein = await within(dialog).findByLabelText('Protein')
    await user.clear(mealProtein)
    await user.type(mealProtein, '150')
    const mealCarbs = await within(dialog).findByLabelText('Carbs')
    await user.clear(mealCarbs)
    await user.type(mealCarbs, '200')
    const mealFat = await within(dialog).findByLabelText('Fat')
    await user.clear(mealFat)
    await user.type(mealFat, '70')
    await user.click(await within(dialog).findByRole('button', { name: 'Create plan' }))
    expect(await screen.findByText('Plan created')).toBeInTheDocument()
    expect(await screen.findByText('Cut Guide')).toBeInTheDocument()
  })

  it('shows validation errors when the content is incomplete', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    await user.click(await screen.findByRole('button', { name: 'New plan' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(await within(dialog).findByLabelText('Title'), 'Incomplete')
    const name = await within(dialog).findByLabelText('Exercise name')
    await user.clear(name)
    await user.click(await within(dialog).findByRole('button', { name: 'Create plan' }))
    expect(await within(dialog).findByText('Exercise name is required')).toBeInTheDocument()
  })

  it('auto-formats the checkpoint date as the coach types', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    const workoutTemplate = await screen.findByRole('button', {
      name: 'Assign Full Body Foundation to a client',
    })
    await user.click(workoutTemplate)
    const dialog = await screen.findByRole('dialog')
    await user.click(await within(dialog).findByRole('combobox', { name: 'Client' }))
    await user.click(await screen.findByRole('option', { name: 'Hany Farouk' }))
    const dateInput = await within(dialog).findByLabelText('Checkpoint date')
    const checkpointDate = futureDate(30)
    const [year, month, day] = checkpointDate.split('-')
    await user.type(dateInput, requireValue(year))
    expect(dateInput).toHaveValue(`${year}-`)
    await user.type(dateInput, requireValue(month))
    expect(dateInput).toHaveValue(`${year}-${month}-`)
    await user.type(dateInput, requireValue(day))
    expect(dateInput).toHaveValue(checkpointDate)
    await user.click(await within(dialog).findByRole('button', { name: 'Assign to client' }))
    expect(
      await screen.findByText('Full Body Foundation assigned to Hany Farouk'),
    ).toBeInTheDocument()
  })

  it('removes the separator when deleting the date', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    const workoutTemplate = await screen.findByRole('button', {
      name: 'Assign Full Body Foundation to a client',
    })
    await user.click(workoutTemplate)
    const dialog = await screen.findByRole('dialog')
    const dateInput = await within(dialog).findByLabelText('Checkpoint date')
    await user.type(dateInput, '2026')
    expect(dateInput).toHaveValue('2026-')
    await user.type(dateInput, '{backspace}')
    expect(dateInput).toHaveValue('2026')
    await user.type(dateInput, '{backspace}')
    expect(dateInput).toHaveValue('202')
  })

  it('assigns a template to a client and shows a confirmation toast', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    const workoutTemplate = await screen.findByRole('button', {
      name: 'Assign Full Body Foundation to a client',
    })
    await user.click(workoutTemplate)
    const dialog = await screen.findByRole('dialog')
    await user.click(await within(dialog).findByRole('combobox', { name: 'Client' }))
    await user.click(await screen.findByRole('option', { name: 'Hany Farouk' }))
    await user.click(await within(dialog).findByRole('button', { name: 'Open calendar' }))
    const nextMonth = await screen.findByRole('button', { name: 'Next month' })
    const targetDate = firstOfNextMonth()
    const monthLabel = targetDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })
    const dayLabel = targetDate.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
    for (let i = 0; i < 12; i += 1) {
      if (screen.queryByText(monthLabel)) {
        break
      }
      await user.click(nextMonth)
    }
    await user.click(await screen.findByRole('button', { name: new RegExp(dayLabel) }))
    await user.click(await within(dialog).findByRole('button', { name: 'Assign to client' }))
    expect(
      await screen.findByText('Full Body Foundation assigned to Hany Farouk'),
    ).toBeInTheDocument()
    const assigned = getDatabase().plans.find(
      (plan) => plan.clientId === ids['client-8'] && plan.title === 'Full Body Foundation',
    )
    expect(assigned).toBeDefined()
    expect(assigned?.checkpointDate).toBe(toDateInputValue(targetDate))
  })

  it('deletes a template with template-specific copy and keeps assigned plans', async () => {
    const user = userEvent.setup()
    const assignedBefore = getDatabase().plans.filter(
      (plan) => plan.clientId !== null && plan.title === 'Full Body Foundation',
    )
    renderAt('/plan-builder')
    await user.click(await screen.findByRole('button', { name: 'Delete Full Body Foundation' }))
    const confirmDialog = await screen.findByRole('alertdialog')
    expect(
      within(confirmDialog).getByText('Delete template "Full Body Foundation"?'),
    ).toBeInTheDocument()
    expect(
      within(confirmDialog).getByText(
        'This deletes the template only. Plans already assigned to clients are copies and are not affected.',
      ),
    ).toBeInTheDocument()
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete template' }))
    expect(await screen.findByText('Full Body Foundation deleted')).toBeInTheDocument()
    expect(getDatabase().plans.some((plan) => plan.id === ids['template-workout'])).toBe(false)
    expect(
      getDatabase().plans.filter(
        (plan) => plan.clientId !== null && plan.title === 'Full Body Foundation',
      ),
    ).toHaveLength(assignedBefore.length)
  })

  it('edits a template in place', async () => {
    const user = userEvent.setup()
    renderAt('/plan-builder')
    await user.click(await screen.findByRole('button', { name: 'Edit Full Body Foundation' }))
    const dialog = await screen.findByRole('dialog')
    const firstName = firstItem(await within(dialog).findAllByLabelText('Exercise name'))
    await user.clear(firstName)
    await user.type(firstName, 'Deadlift')
    await user.click(await within(dialog).findByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Plan updated')).toBeInTheDocument()
    const template = getDatabase().plans.find((plan) => plan.id === ids['template-workout'])
    expect(template?.content).toEqual({
      exercises: [
        {
          id: '9f3a1000-0000-4000-8000-000000000001',
          name: 'Deadlift',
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
    expect(template?.title).toBe('Full Body Foundation')
  })
})
