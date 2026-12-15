import type { CheckIn, Plan, PlanType } from '@/data/types'
import { buildCheckInChanges } from './checkInDiff/builders'
import type { CheckInChange, ComparisonMode } from './checkInDiff/types'

export const TYPE_ORDER: PlanType[] = ['workout', 'nutrition', 'cardio']

export const TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

export const DELETED_PLAN_LABEL = '(deleted)'

export interface CheckInEntry {
  checkIn: CheckIn
  plan: Plan | null
  changes: CheckInChange[]
}

export interface CheckInTypeGroup {
  type: PlanType
  entries: CheckInEntry[]
}

// A deleted plan leaves its check-ins behind, so the plan type comes from the
// log the check-in carries instead of from the missing plan record.
function loggedType(checkIn: CheckIn): PlanType | null {
  if (checkIn.workoutLog) return 'workout'
  if (checkIn.nutritionLog) return 'nutrition'
  if (checkIn.cardioLog) return 'cardio'
  return null
}

export function getLoggedChangedCount(checkIn: CheckIn): number {
  const entries = [
    ...(checkIn.workoutLog?.exercises ?? []),
    ...(checkIn.nutritionLog?.meals ?? []),
    ...(checkIn.cardioLog?.exercises ?? []),
  ]
  return entries.filter((entry) => entry.status === 'changed').length
}

export function buildCheckInGroups(
  checkIns: CheckIn[],
  plansById: Map<string, Plan>,
  comparisonMode: ComparisonMode,
): CheckInTypeGroup[] {
  const groupsByType = new Map<PlanType, CheckInEntry[]>()
  const ordered = [...checkIns].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  for (let i = 0; i < ordered.length; i++) {
    const checkIn = ordered[i]
    const plan = plansById.get(checkIn.planId) ?? null
    const type = plan?.type ?? loggedType(checkIn)
    if (!type) {
      continue
    }
    const previousCheckIn = ordered[i + 1]
    const entries = groupsByType.get(type) ?? []
    entries.push({
      checkIn,
      plan,
      changes: plan ? buildCheckInChanges(plan, checkIn, previousCheckIn, comparisonMode) : [],
    })
    groupsByType.set(type, entries)
  }
  return TYPE_ORDER.filter((type) => groupsByType.has(type)).map((type) => ({
    type,
    entries: groupsByType.get(type) ?? [],
  }))
}
