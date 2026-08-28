import type { CheckIn } from '@/data/types'
import { formatDeltaWithUnit, formatSignedDelta, formatSignedDuration } from './formatting'

interface ActualFields {
  sets?: number
  reps?: number
  weight?: number
  durationSeconds?: number
  caloriesBurned?: number
  calories?: number
  macros?: { protein: number; carbs: number; fat: number }
}

function formatLastActuals(current: ActualFields, last: ActualFields): string {
  const parts: string[] = []
  if (current.sets !== undefined && last.sets !== undefined && current.sets !== last.sets) {
    const delta = current.sets - last.sets
    parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'set' : 'sets'))
  }
  if (current.reps !== undefined && last.reps !== undefined && current.reps !== last.reps) {
    const delta = current.reps - last.reps
    parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'rep' : 'reps'))
  }
  if (current.weight !== undefined && last.weight !== undefined && current.weight !== last.weight) {
    parts.push(`${formatSignedDelta(current.weight - last.weight)} kg`)
  }
  if (
    current.durationSeconds !== undefined &&
    last.durationSeconds !== undefined &&
    current.durationSeconds !== last.durationSeconds
  ) {
    parts.push(formatSignedDuration(current.durationSeconds - last.durationSeconds))
  }
  if (
    current.caloriesBurned !== undefined &&
    last.caloriesBurned !== undefined &&
    current.caloriesBurned !== last.caloriesBurned
  ) {
    parts.push(`${formatSignedDelta(current.caloriesBurned - last.caloriesBurned)} kcal`)
  }
  if (
    current.calories !== undefined &&
    last.calories !== undefined &&
    current.calories !== last.calories
  ) {
    parts.push(`${formatSignedDelta(current.calories - last.calories)} kcal`)
  }
  if (current.macros && last.macros) {
    const pairs = [
      ['protein', 'P'],
      ['carbs', 'C'],
      ['fat', 'F'],
    ] as const
    for (const [macroKey, label] of pairs) {
      const cur = current.macros[macroKey]
      const prev = last.macros[macroKey]
      if (cur !== undefined && prev !== undefined && cur !== prev) {
        parts.push(formatDeltaWithUnit(cur - prev, label))
      }
    }
  }
  return parts.join(' · ')
}

function trackLastValues<T>(
  result: Map<string, string>,
  lastByItem: Map<string, ActualFields>,
  checkInId: string,
  entries: T[],
  itemId: (entry: T) => string | undefined,
  getItemName: (entry: T) => string | undefined,
  actuals: (entry: T) => ActualFields,
): void {
  entries.forEach((entry, index) => {
    const id = itemId(entry)
    const key = id ? `plan-${id}` : `free-${getItemName(entry) ?? index}`
    const changeKey = id ?? `free-${getItemName(entry) ?? index}`
    const current = actuals(entry)
    const last = lastByItem.get(key)
    if (last) {
      const text = formatLastActuals(current, last)
      if (text) {
        result.set(`${checkInId}:${changeKey}`, text)
      }
    }
    lastByItem.set(key, current)
  })
}

export function buildLastSessionChanges(checkIns: CheckIn[]): Map<string, string> {
  const result = new Map<string, string>()
  const lastByItem = new Map<string, ActualFields>()
  const ordered = [...checkIns].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  for (const checkIn of ordered) {
    trackLastValues(
      result,
      lastByItem,
      checkIn.id,
      checkIn.workoutLog?.exercises ?? [],
      (entry) => entry.planExerciseId,
      (entry) => entry.name,
      (entry) => ({
        sets: entry.actualSets,
        reps: entry.actualReps,
        weight: entry.actualWeight,
      }),
    )
    trackLastValues(
      result,
      lastByItem,
      checkIn.id,
      checkIn.cardioLog?.exercises ?? [],
      (entry) => entry.planExerciseId,
      (entry) => entry.name,
      (entry) => ({
        sets: entry.actualSets,
        reps: entry.actualReps,
        durationSeconds: entry.actualDurationSeconds,
        caloriesBurned: entry.actualCaloriesBurned,
      }),
    )
    trackLastValues(
      result,
      lastByItem,
      checkIn.id,
      checkIn.nutritionLog?.meals ?? [],
      (entry) => entry.planMealId,
      (entry) => entry.name,
      (entry) => ({ calories: entry.actualCalories, macros: entry.actualMacros }),
    )
  }
  return result
}
