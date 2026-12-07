import type { CheckIn, Plan, PlanType } from '@/data/types'
import { buildCheckInChanges } from './checkInDiff/builders'
import type { CheckInChange, ComparisonMode } from './checkInDiff/types'

export const TYPE_ORDER: PlanType[] = ['workout', 'nutrition', 'cardio']

export const TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

export interface CheckInEntry {
  checkIn: CheckIn
  plan: Plan
  changes: CheckInChange[]
}

export interface CheckInTypeGroup {
  type: PlanType
  entries: CheckInEntry[]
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
    const plan = plansById.get(checkIn.planId)
    if (!plan) {
      continue
    }
    const previousCheckIn = ordered[i + 1]
    const entries = groupsByType.get(plan.type) ?? []
    entries.push({
      checkIn,
      plan,
      changes: buildCheckInChanges(plan, checkIn, previousCheckIn, comparisonMode),
    })
    groupsByType.set(plan.type, entries)
  }
  return TYPE_ORDER.filter((type) => groupsByType.has(type)).map((type) => ({
    type,
    entries: groupsByType.get(type) ?? [],
  }))
}
