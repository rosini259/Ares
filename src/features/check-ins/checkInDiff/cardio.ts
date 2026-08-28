import type { CheckIn, Plan } from '@/data/types'
import { formatDeltaWithUnit, formatDuration, formatSignedDuration } from './formatting'
import { toChange } from './utils'
import type { CheckInChange, ComparisonMode } from './types'
import { isCardioPlan } from './types'

function findPreviousCardioExercise(
  previousCheckIn: CheckIn | undefined,
  planExerciseId: string | undefined,
):
  | {
      actualSets?: number
      actualReps?: number
      actualDurationSeconds?: number
      actualCaloriesBurned?: number
    }
  | undefined {
  if (!previousCheckIn) return undefined
  for (const ex of previousCheckIn.cardioLog?.exercises ?? []) {
    if (planExerciseId && ex.planExerciseId === planExerciseId) return ex
  }
  return undefined
}

function cardioChange(
  plan: Plan,
  entry: {
    planExerciseId?: string
    actualDurationSeconds?: number
    actualReps?: number
    actualSets?: number
    actualCaloriesBurned?: number
  },
  previousCheckIn?: CheckIn,
): string {
  const prev = findPreviousCardioExercise(previousCheckIn, entry.planExerciseId)
  if (prev) {
    const parts: string[] = []
    if (entry.actualDurationSeconds !== undefined && prev.actualDurationSeconds !== undefined) {
      const delta = entry.actualDurationSeconds - prev.actualDurationSeconds
      if (delta !== 0) parts.push(formatSignedDuration(delta))
    }
    if (entry.actualReps !== undefined && prev.actualReps !== undefined) {
      const delta = entry.actualReps - prev.actualReps
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'rep' : 'reps'))
    }
    if (entry.actualSets !== undefined && prev.actualSets !== undefined) {
      const delta = entry.actualSets - prev.actualSets
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'set' : 'sets'))
    }
    if (entry.actualCaloriesBurned !== undefined && prev.actualCaloriesBurned !== undefined) {
      const delta = entry.actualCaloriesBurned - prev.actualCaloriesBurned
      if (delta !== 0) parts.push(formatDeltaWithUnit(delta, 'kcal'))
    }
    return parts.join(' · ')
  }

  if (!isCardioPlan(plan)) return ''
  const exercise = entry.planExerciseId
    ? plan.content.exercises.find((item) => item.id === entry.planExerciseId)
    : undefined
  const parts: string[] = []
  if (exercise) {
    if (entry.actualDurationSeconds !== undefined && exercise.durationSeconds !== undefined) {
      const delta = entry.actualDurationSeconds - exercise.durationSeconds
      if (delta !== 0) parts.push(formatSignedDuration(delta))
    }
    if (entry.actualReps !== undefined && exercise.reps !== undefined) {
      const delta = entry.actualReps - exercise.reps
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'rep' : 'reps'))
    }
    if (entry.actualSets !== undefined && exercise.sets !== undefined) {
      const delta = entry.actualSets - exercise.sets
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'set' : 'sets'))
    }
    if (entry.actualCaloriesBurned !== undefined && exercise.targetCalories !== undefined) {
      const delta = entry.actualCaloriesBurned - exercise.targetCalories
      if (delta !== 0) parts.push(formatDeltaWithUnit(delta, 'kcal'))
    }
  }
  if (!exercise) {
    if (entry.actualDurationSeconds !== undefined)
      parts.push(formatDuration(entry.actualDurationSeconds))
    if (entry.actualReps !== undefined) parts.push(`${entry.actualReps} reps`)
    if (entry.actualSets !== undefined) parts.push(`${entry.actualSets} sets`)
    if (entry.actualCaloriesBurned !== undefined) parts.push(`${entry.actualCaloriesBurned} kcal`)
  }
  return parts.join(' · ')
}

export function buildCardioChanges(
  plan: Plan,
  checkIn: CheckIn,
  previousCheckIn?: CheckIn,
  comparisonMode?: ComparisonMode,
): CheckInChange[] {
  return (checkIn.cardioLog?.exercises ?? [])
    .map((entry, index) =>
      toChange(
        plan,
        'cardio',
        entry.planExerciseId,
        entry.name,
        entry.status,
        cardioChange(plan, entry, previousCheckIn),
        entry.notes,
        'cardio',
        index,
        entry.coachNote,
        comparisonMode,
      ),
    )
    .filter((change): change is CheckInChange => change !== null)
}
