import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  CardioPlanContent,
  NutritionPlanContent,
  PlanContent,
  WorkoutPlanContent,
} from '@/data/types'
import { CardioContentForm } from '@/features/plan-editing/components/CardioContentForm'
import { NutritionContentForm } from '@/features/plan-editing/components/NutritionContentForm'
import { WorkoutContentForm } from '@/features/plan-editing/components/WorkoutContentForm'

function isWorkoutContent(content: PlanContent): content is WorkoutPlanContent {
  return 'exercises' in content && content.exercises.every((item) => 'targetSets' in item)
}

function isCardioContent(content: PlanContent): content is CardioPlanContent {
  return 'exercises' in content && content.exercises.every((item) => !('targetSets' in item))
}

function isNutritionContent(content: PlanContent): content is NutritionPlanContent {
  return 'meals' in content
}

function renderWorkoutForm(onSubmit: (content: PlanContent) => void) {
  return render(
    <WorkoutContentForm
      submitLabel="Save plan"
      isSubmitting={false}
      error={null}
      onSubmit={onSubmit}
    />,
  )
}

function renderNutritionForm(onSubmit: (content: PlanContent) => void) {
  return render(
    <NutritionContentForm
      submitLabel="Save plan"
      isSubmitting={false}
      error={null}
      onSubmit={onSubmit}
    />,
  )
}

function renderCardioForm(onSubmit: (content: PlanContent) => void) {
  return render(
    <CardioContentForm
      submitLabel="Save plan"
      isSubmitting={false}
      error={null}
      onSubmit={onSubmit}
    />,
  )
}

async function fillMealToMatchTargets(user: ReturnType<typeof userEvent.setup>): Promise<void> {
  await user.type(screen.getByLabelText('Meal name'), 'Breakfast')
  await user.type(screen.getByLabelText('Meal 1 food item 1'), '2 eggs')
  await user.clear(screen.getByLabelText('Kcal'))
  await user.type(screen.getByLabelText('Kcal'), '2000')
  await user.clear(screen.getByLabelText('Protein'))
  await user.type(screen.getByLabelText('Protein'), '150')
  await user.clear(screen.getByLabelText('Carbs'))
  await user.type(screen.getByLabelText('Carbs'), '200')
  await user.clear(screen.getByLabelText('Fat'))
  await user.type(screen.getByLabelText('Fat'), '70')
}

describe('WorkoutContentForm', () => {
  it('blocks saving until every exercise has a name', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(content: PlanContent) => void>()
    renderWorkoutForm(onSubmit)

    await user.click(screen.getByRole('button', { name: 'Save plan' }))

    expect(await screen.findByText('Exercise name is required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the exercise prescription', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(content: PlanContent) => void>()
    renderWorkoutForm(onSubmit)

    await user.type(screen.getByLabelText('Exercise name'), 'Back squat')
    await user.click(screen.getByRole('button', { name: 'Save plan' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const content = onSubmit.mock.calls[0]?.[0]
    if (!content || !isWorkoutContent(content)) {
      throw new Error('Expected workout content')
    }
    expect(content.exercises[0]?.name).toBe('Back squat')
    expect(content.exercises[0]?.targetSets).toBe(3)
    expect(content.exercises[0]?.targetReps).toBe(10)
  })

  it('adds and removes exercises', async () => {
    const user = userEvent.setup()
    renderWorkoutForm(vi.fn<(content: PlanContent) => void>())

    await user.click(screen.getByRole('button', { name: 'Add exercise' }))
    expect(screen.getAllByLabelText('Exercise name')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Remove exercise 2' }))
    expect(screen.getAllByLabelText('Exercise name')).toHaveLength(1)
  })
})

describe('NutritionContentForm', () => {
  it('adds and removes food items while keeping the remaining values aligned', async () => {
    const user = userEvent.setup()
    renderNutritionForm(vi.fn<(content: PlanContent) => void>())

    await user.type(screen.getByLabelText('Meal 1 food item 1'), '2 eggs')
    await user.click(screen.getByRole('button', { name: 'Add food item' }))
    await user.type(screen.getByLabelText('Meal 1 food item 2'), 'Toast')
    await user.click(screen.getByRole('button', { name: 'Remove food item 1' }))

    expect(screen.getAllByLabelText('Meal 1 food item 1')).toHaveLength(1)
    expect(screen.getByLabelText('Meal 1 food item 1')).toHaveValue('Toast')
  })

  it('blocks saving when the meals do not match the plan targets', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(content: PlanContent) => void>()
    renderNutritionForm(onSubmit)

    await user.click(screen.getByRole('button', { name: 'Save plan' }))

    expect(
      await screen.findByText('Meal calories (0) must equal target (2000)'),
    ).toBeInTheDocument()
    expect(screen.getByText('Meal protein (0) must equal target (150)')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('saves when the meal totals match the targets', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(content: PlanContent) => void>()
    renderNutritionForm(onSubmit)

    await fillMealToMatchTargets(user)
    await user.click(screen.getByRole('button', { name: 'Save plan' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const content = onSubmit.mock.calls[0]?.[0]
    if (!content || !isNutritionContent(content)) {
      throw new Error('Expected nutrition content')
    }
    expect(content.targetCalories).toBe(2000)
    expect(content.meals[0]?.name).toBe('Breakfast')
    expect(content.meals[0]?.targetMacros).toEqual({ protein: 150, carbs: 200, fat: 70 })
  })
})

describe('CardioContentForm', () => {
  it('blocks saving until the exercise has a name', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(content: PlanContent) => void>()
    renderCardioForm(onSubmit)

    await user.click(screen.getByRole('button', { name: 'Save plan' }))

    expect(await screen.findByText('Exercise name is required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the cardio prescription with its default duration', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(content: PlanContent) => void>()
    renderCardioForm(onSubmit)

    await user.type(screen.getByLabelText('Exercise name'), 'Treadmill intervals')
    await user.click(screen.getByRole('button', { name: 'Save plan' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const content = onSubmit.mock.calls[0]?.[0]
    if (!content || !isCardioContent(content)) {
      throw new Error('Expected cardio content')
    }
    expect(content.exercises[0]?.name).toBe('Treadmill intervals')
    expect(content.exercises[0]?.durationSeconds).toBe(1800)
  })
})
