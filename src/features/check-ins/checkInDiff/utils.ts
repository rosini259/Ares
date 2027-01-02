import i18next from 'i18next'
import type { CheckInChange, ComparisonMode, LogType } from './types'
import type { Plan } from '@/data/types'
import { isNutritionPlan, isWorkoutPlan, isCardioPlan } from './types'

export function itemName(
  plan: Plan,
  id: string,
  type: 'workout' | 'cardio' | 'meal',
): string | null {
  if (type === 'meal' && isNutritionPlan(plan)) {
    const meal = plan.content.meals.find((item) => item.id === id)
    return meal?.name ?? null
  }
  if (isWorkoutPlan(plan)) {
    const exercise = plan.content.exercises.find((item) => item.id === id)
    return exercise?.name ?? null
  }
  if (isCardioPlan(plan)) {
    const exercise = plan.content.exercises.find((item) => item.id === id)
    return exercise?.name ?? null
  }
  return null
}

export function toChange(
  plan: Plan,
  type: 'workout' | 'cardio' | 'meal',
  id: string | undefined,
  name: string | undefined,
  status: 'as_planned' | 'changed',
  change: string,
  notes: string | undefined,
  logType: LogType,
  index: number,
  coachNote?: string,
  comparisonMode?: ComparisonMode,
): CheckInChange | null {
  if (status === 'as_planned' && !notes && comparisonMode !== 'previous') {
    return null
  }
  const base = { logType, entryIndex: index, coachNote }
  if (!id) {
    return {
      ...base,
      key: `free-${name ?? index ?? 'x'}`,
      name: name ?? i18next.t('checkIns:diff.addedItem'),
      existsInPlan: false,
      change,
      notes,
    }
  }
  const resolved = itemName(plan, id, type)
  return {
    ...base,
    key: id,
    name: resolved ?? i18next.t('checkIns:diff.itemRemoved'),
    existsInPlan: resolved !== null,
    change,
    notes,
  }
}
