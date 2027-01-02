import type { CheckIn, Plan } from '@/data/types'
import { formatNumber } from '@/i18n/format'
import {
  countUnitLabel,
  formatCountDelta,
  formatDuration,
  formatSignedDuration,
  unitLabel,
} from './formatting'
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
    for (const part of [
      formatCountDelta(entry.actualReps, prev.actualReps, 'rep'),
      formatCountDelta(entry.actualSets, prev.actualSets, 'set'),
      formatCountDelta(entry.actualCaloriesBurned, prev.actualCaloriesBurned, 'kcal'),
    ]) {
      if (part) parts.push(part)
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
    for (const part of [
      formatCountDelta(entry.actualReps, exercise.reps, 'rep'),
      formatCountDelta(entry.actualSets, exercise.sets, 'set'),
      formatCountDelta(entry.actualCaloriesBurned, exercise.targetCalories, 'kcal'),
    ]) {
      if (part) parts.push(part)
    }
  }
  if (!exercise) {
    if (entry.actualDurationSeconds !== undefined)
      parts.push(formatDuration(entry.actualDurationSeconds))
    if (entry.actualReps !== undefined)
      parts.push(`${formatNumber(entry.actualReps)} ${countUnitLabel('rep', entry.actualReps)}`)
    if (entry.actualSets !== undefined)
      parts.push(`${formatNumber(entry.actualSets)} ${countUnitLabel('set', entry.actualSets)}`)
    if (entry.actualCaloriesBurned !== undefined)
      parts.push(`${formatNumber(entry.actualCaloriesBurned)} ${unitLabel('kcal')}`)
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
