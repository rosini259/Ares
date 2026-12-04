import type { CheckIn } from '@/data/types'

const DAY_MS = 86_400_000

// Streak aggregates across all plan types for the client — any submitted
// check-in (workout/nutrition/cardio) counts for that day. This is
// intentionally different from compliance which is per-plan-type.
export function getCheckInStreak(checkIns: CheckIn[]): number {
  const dayStarts = new Set(checkIns.map((checkIn) => dayStart(checkIn.date)))
  const days = [...dayStarts].sort((a, b) => b - a)
  if (days.length === 0) {
    return 0
  }
  let streak = 1
  for (let i = 1; i < days.length; i++) {
    if (days[i - 1] - days[i] <= DAY_MS) {
      streak += 1
    } else {
      break
    }
  }
  return streak
}

export interface BodyWeightPoint {
  date: string
  weight: number
}

export function getBodyWeightPoints(checkIns: CheckIn[]): BodyWeightPoint[] {
  return checkIns
    .filter((checkIn) => checkIn.nutritionLog?.bodyWeight !== undefined)
    .map((checkIn) => ({
      date: checkIn.date,
      weight: checkIn.nutritionLog!.bodyWeight!,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export function getLatestBodyWeight(checkIns: CheckIn[]): number | null {
  const points = getBodyWeightPoints(checkIns)
  return points.length > 0 ? points[points.length - 1].weight : null
}

export interface BodyWeightDeltaPoint {
  date: string
  delta: number | null
}

export function getBodyWeightDeltaPoints(checkIns: CheckIn[]): BodyWeightDeltaPoint[] {
  const points = getBodyWeightPoints(checkIns)
  return points.map((point, index) => {
    if (index === 0) {
      return { date: point.date, delta: null }
    }
    const delta = point.weight - points[index - 1].weight
    return { date: point.date, delta: Math.round(delta * 10) / 10 }
  })
}

export function getWeightChange(checkIns: CheckIn[]): number | null {
  const points = getBodyWeightPoints(checkIns)
  if (points.length < 2) {
    return null
  }
  return points[points.length - 1].weight - points[0].weight
}

function dayStart(iso: string): number {
  const date = new Date(iso)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}
