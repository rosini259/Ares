import type { CheckIn, Plan } from '@/data/types'
import type { CheckInChange, ComparisonMode } from './types'
import { buildWorkoutChanges } from './workout'
import { buildCardioChanges } from './cardio'
import { buildNutritionChanges } from './nutrition'

export function buildCheckInChanges(
  plan: Plan,
  checkIn: CheckIn,
  previousCheckIn?: CheckIn,
  comparisonMode: ComparisonMode = 'plan',
): CheckInChange[] {
  const prev = comparisonMode === 'previous' ? previousCheckIn : undefined
  if (plan.type === 'workout') return buildWorkoutChanges(plan, checkIn, prev, comparisonMode)
  if (plan.type === 'nutrition') return buildNutritionChanges(plan, checkIn, prev, comparisonMode)
  return buildCardioChanges(plan, checkIn, prev, comparisonMode)
}

export function getChangedCount(
  plan: Plan,
  checkIn: CheckIn,
  previousCheckIn?: CheckIn,
  comparisonMode?: ComparisonMode,
): number {
  return buildCheckInChanges(plan, checkIn, previousCheckIn, comparisonMode).length
}
