import type { CheckIn, Plan } from '@/data/types'
import { formatDeltaWithUnit, formatSignedDelta } from './formatting'
import { toChange } from './utils'
import type { CheckInChange, ComparisonMode } from './types'
import { isWorkoutPlan } from './types'

function findPreviousExercise(
  previousCheckIn: CheckIn | undefined,
  planExerciseId: string | undefined,
  entryName: string | undefined,
): { actualSets?: number; actualReps?: number; actualWeight?: number } | undefined {
  if (!previousCheckIn) return undefined
  for (const ex of previousCheckIn.workoutLog?.exercises ?? []) {
    if (planExerciseId && ex.planExerciseId === planExerciseId) return ex
    if (!planExerciseId && entryName && ex.name === entryName) return ex
  }
  return undefined
}

function workoutChange(
  plan: Plan,
  entry: {
    planExerciseId?: string
    actualSets?: number
    actualReps?: number
    actualWeight?: number
  },
  previousCheckIn?: CheckIn,
): string {
  const prev = findPreviousExercise(previousCheckIn, entry.planExerciseId, undefined)
  if (prev) {
    const parts: string[] = []
    if (entry.actualSets !== undefined && prev.actualSets !== undefined) {
      const delta = entry.actualSets - prev.actualSets
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'set' : 'sets'))
    }
    if (entry.actualReps !== undefined && prev.actualReps !== undefined) {
      const delta = entry.actualReps - prev.actualReps
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'rep' : 'reps'))
    }
    if (entry.actualWeight !== undefined && prev.actualWeight !== undefined) {
      const delta = entry.actualWeight - prev.actualWeight
      if (delta !== 0) parts.push(`${formatSignedDelta(delta)} kg`)
    }
    return parts.join(' · ')
  }

  if (!isWorkoutPlan(plan)) return ''
  const exercise = entry.planExerciseId
    ? plan.content.exercises.find((item) => item.id === entry.planExerciseId)
    : undefined
  const parts: string[] = []
  if (exercise) {
    if (entry.actualSets !== undefined && exercise.targetSets !== undefined) {
      const delta = entry.actualSets - exercise.targetSets
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'set' : 'sets'))
    }
    if (entry.actualReps !== undefined && exercise.targetReps !== undefined) {
      const delta = entry.actualReps - exercise.targetReps
      if (delta !== 0)
        parts.push(formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? 'rep' : 'reps'))
    }
  }
  if (!exercise && entry.actualSets !== undefined) parts.push(`${entry.actualSets} sets`)
  if (!exercise && entry.actualReps !== undefined) parts.push(`${entry.actualReps} reps`)
  if (entry.actualWeight !== undefined) parts.push(`${entry.actualWeight} kg`)
  return parts.join(' · ')
}

export function buildWorkoutChanges(
  plan: Plan,
  checkIn: CheckIn,
  previousCheckIn?: CheckIn,
  comparisonMode?: ComparisonMode,
): CheckInChange[] {
  return (checkIn.workoutLog?.exercises ?? [])
    .map((entry, index) =>
      toChange(
        plan,
        'workout',
        entry.planExerciseId,
        entry.name,
        entry.status,
        workoutChange(plan, entry, previousCheckIn),
        entry.notes,
        'workout',
        index,
        entry.coachNote,
        comparisonMode,
      ),
    )
    .filter((change): change is CheckInChange => change !== null)
}
