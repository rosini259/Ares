import i18next from 'i18next'
import type { CheckIn, Plan } from '@/data/types'
import { formatNumber } from '@/i18n/format'
import { formatDeltaWithUnit, unitLabel } from './formatting'
import { toChange } from './utils'
import type { CheckInChange, ComparisonMode } from './types'
import { isNutritionPlan } from './types'

function findPreviousMeal(
  previousCheckIn: CheckIn | undefined,
  planMealId: string | undefined,
):
  | { actualCalories?: number; actualMacros?: { protein: number; carbs: number; fat: number } }
  | undefined {
  if (!previousCheckIn) return undefined
  for (const meal of previousCheckIn.nutritionLog?.meals ?? []) {
    if (planMealId && meal.planMealId === planMealId) return meal
  }
  return undefined
}

function mealChange(
  plan: Plan,
  entry: {
    planMealId?: string
    actualCalories?: number
    actualMacros?: { protein: number; carbs: number; fat: number }
  },
  previousCheckIn?: CheckIn,
): string {
  const prev = findPreviousMeal(previousCheckIn, entry.planMealId)
  if (prev) {
    const parts: string[] = []
    if (entry.actualCalories !== undefined && prev.actualCalories !== undefined) {
      const delta = entry.actualCalories - prev.actualCalories
      if (delta !== 0) parts.push(formatDeltaWithUnit(delta, unitLabel('kcal')))
    }
    if (entry.actualMacros && prev.actualMacros) {
      const pairs = [
        ['protein', 'protein'],
        ['carbs', 'carbs'],
        ['fat', 'fat'],
      ] as const
      for (const [macroKey, unit] of pairs) {
        const cur = entry.actualMacros[macroKey]
        const prevVal = prev.actualMacros[macroKey]
        if (cur !== undefined && prevVal !== undefined && cur !== prevVal) {
          parts.push(formatDeltaWithUnit(cur - prevVal, unitLabel(unit)))
        }
      }
    }
    return parts.join(' · ')
  }

  if (!isNutritionPlan(plan)) return ''
  const meal = entry.planMealId
    ? plan.content.meals.find((item) => item.id === entry.planMealId)
    : undefined
  const parts: string[] = []
  if (meal) {
    if (entry.actualCalories !== undefined) {
      const delta = entry.actualCalories - meal.targetCalories
      if (delta !== 0) parts.push(formatDeltaWithUnit(delta, unitLabel('kcal')))
    }
    if (entry.actualMacros) {
      const target = meal.targetMacros
      if (entry.actualMacros.protein !== undefined) {
        const delta = entry.actualMacros.protein - target.protein
        if (delta !== 0) parts.push(formatDeltaWithUnit(delta, unitLabel('protein')))
      }
      if (entry.actualMacros.carbs !== undefined) {
        const delta = entry.actualMacros.carbs - target.carbs
        if (delta !== 0) parts.push(formatDeltaWithUnit(delta, unitLabel('carbs')))
      }
      if (entry.actualMacros.fat !== undefined) {
        const delta = entry.actualMacros.fat - target.fat
        if (delta !== 0) parts.push(formatDeltaWithUnit(delta, unitLabel('fat')))
      }
    }
  }
  if (!meal) {
    if (entry.actualCalories !== undefined)
      parts.push(`${formatNumber(entry.actualCalories)} ${unitLabel('kcal')}`)
    if (entry.actualMacros) {
      parts.push(
        i18next.t('checkIns:diff.macrosInline', {
          protein: formatNumber(entry.actualMacros.protein),
          carbs: formatNumber(entry.actualMacros.carbs),
          fat: formatNumber(entry.actualMacros.fat),
        }),
      )
    }
  }
  return parts.join(' · ')
}

export function buildNutritionChanges(
  plan: Plan,
  checkIn: CheckIn,
  previousCheckIn?: CheckIn,
  comparisonMode?: ComparisonMode,
): CheckInChange[] {
  return (checkIn.nutritionLog?.meals ?? [])
    .map((entry, index) =>
      toChange(
        plan,
        'meal',
        entry.planMealId,
        entry.name,
        entry.status,
        mealChange(plan, entry, previousCheckIn),
        entry.notes,
        'nutrition',
        index,
        entry.coachNote,
        comparisonMode,
      ),
    )
    .filter((change): change is CheckInChange => change !== null)
}
