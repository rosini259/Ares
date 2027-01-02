import type { CheckIn, Plan } from '@/data/types'
import { formatNumber } from '@/i18n/format'
import { countUnitLabel, formatCountDelta, formatDeltaWithUnit, unitLabel } from './formatting'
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
    for (const part of [
      formatCountDelta(entry.actualSets, prev.actualSets, 'set'),
      formatCountDelta(entry.actualReps, prev.actualReps, 'rep'),
    ]) {
      if (part) parts.push(part)
    }
    if (entry.actualWeight !== undefined && prev.actualWeight !== undefined) {
      const delta = entry.actualWeight - prev.actualWeight
      if (delta !== 0) parts.push(formatDeltaWithUnit(delta, unitLabel('kg')))
    }
    return parts.join(' · ')
  }

  if (!isWorkoutPlan(plan)) return ''
  const exercise = entry.planExerciseId
    ? plan.content.exercises.find((item) => item.id === entry.planExerciseId)
    : undefined
  const parts: string[] = []
  if (exercise) {
    for (const part of [
      formatCountDelta(entry.actualSets, exercise.targetSets, 'set'),
      formatCountDelta(entry.actualReps, exercise.targetReps, 'rep'),
    ]) {
      if (part) parts.push(part)
    }
  }
  if (!exercise && entry.actualSets !== undefined)
    parts.push(`${formatNumber(entry.actualSets)} ${countUnitLabel('set', entry.actualSets)}`)
  if (!exercise && entry.actualReps !== undefined)
    parts.push(`${formatNumber(entry.actualReps)} ${countUnitLabel('rep', entry.actualReps)}`)
  if (entry.actualWeight !== undefined)
    parts.push(`${formatNumber(entry.actualWeight)} ${unitLabel('kg')}`)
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
