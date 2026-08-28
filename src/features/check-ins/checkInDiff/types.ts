import type {
  CardioPlanContent,
  NutritionPlanContent,
  Plan,
  WorkoutPlanContent,
} from '@/data/types'

export type LogType = 'workout' | 'nutrition' | 'cardio'

export type ComparisonMode = 'plan' | 'previous'

export interface CheckInChange {
  key: string
  name: string
  existsInPlan: boolean
  change: string
  notes?: string
  logType: LogType
  entryIndex: number
  coachNote?: string
}

export function isWorkoutPlan(plan: Plan): plan is Plan & { content: WorkoutPlanContent } {
  return plan.type === 'workout'
}

export function isNutritionPlan(plan: Plan): plan is Plan & { content: NutritionPlanContent } {
  return plan.type === 'nutrition'
}

export function isCardioPlan(plan: Plan): plan is Plan & { content: CardioPlanContent } {
  return plan.type === 'cardio'
}
