import type { CheckIn } from '@/data/types'

const DAY_MS = 86_400_000

// Streak aggregates across all plan types for the client — any submitted
// check-in (workout/nutrition/cardio) counts for that day. This is
// intentionally different from compliance which is per-plan-type.
export function getCheckInStreak(checkIns: CheckIn[]): number {
  const dayNumbers = new Set(checkIns.map((checkIn) => localDayNumber(checkIn.date)))
  const days = [...dayNumbers].sort((a, b) => b - a)
  if (days.length === 0) {
    return 0
  }
  let streak = 1
  for (let i = 1; i < days.length; i++) {
    const current = days[i]
    const previous = days[i - 1]
    if (current === undefined || previous === undefined) {
      break
    }
    if (previous - current === 1) {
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
    .flatMap((checkIn) => {
      const weight = checkIn.nutritionLog?.bodyWeight
      if (weight === undefined) {
        return []
      }
      return [{ date: checkIn.date, weight }]
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export function getLatestBodyWeight(checkIns: CheckIn[]): number | null {
  const points = getBodyWeightPoints(checkIns)
  return points.at(-1)?.weight ?? null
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
    const previous = points[index - 1]
    if (!previous) {
      return { date: point.date, delta: null }
    }
    const delta = point.weight - previous.weight
    return { date: point.date, delta: Math.round(delta * 10) / 10 }
  })
}

export function getWeightChange(checkIns: CheckIn[]): number | null {
  const points = getBodyWeightPoints(checkIns)
  const first = points[0]
  const last = points.at(-1)
  if (points.length < 2 || !first || !last) {
    return null
  }
  return last.weight - first.weight
}

// Local calendar days, not elapsed milliseconds: a daylight-saving day is 23 or
// 25 hours long, so subtracting timestamps would break a correct streak.
function localDayNumber(iso: string): number {
  const date = new Date(iso)
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)
}
