import type {
  CardioExerciseLogEntry,
  CardioPlanContent,
  CheckIn,
  ExerciseLogEntry,
  MealLogEntry,
  NutritionPlanContent,
  Plan,
  WorkoutPlanContent,
} from '@/data/types'

type logType = 'workout' | 'nutrition' | 'cardio'

function isWorkoutPlan(plan: Plan): plan is Plan & { content: WorkoutPlanContent } {
  return plan.type === 'workout'
}

function isNutritionPlan(plan: Plan): plan is Plan & { content: NutritionPlanContent } {
  return plan.type === 'nutrition'
}

function isCardioPlan(plan: Plan): plan is Plan & { content: CardioPlanContent } {
  return plan.type === 'cardio'
}

export interface CheckInChange {
  key: string
  name: string
  existsInPlan: boolean
  change: string
  notes?: string
  logType: logType
  entryIndex: number
  coachNote?: string
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${rest.toString().padStart(2, '0')}`
}

function formatSignedDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10
  const abs = Math.abs(rounded)
  const text = Number.isInteger(abs) ? String(abs) : abs.toFixed(1)
  return `${rounded < 0 ? '-' : '+'}${text}`
}

function formatDeltaWithUnit(value: number, unit: string): string {
  return `${formatSignedDelta(value)} ${unit}`
}

function formatSignedDuration(seconds: number): string {
  return `${seconds < 0 ? '-' : '+'}${formatDuration(Math.abs(seconds))}`
}

function workoutChange(plan: Plan, entry: ExerciseLogEntry): string {
  if (!isWorkoutPlan(plan)) {
    return ''
  }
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

function cardioChange(plan: Plan, entry: CardioExerciseLogEntry): string {
  if (!isCardioPlan(plan)) {
    return ''
  }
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

function mealChange(plan: Plan, entry: MealLogEntry): string {
  if (!isNutritionPlan(plan)) {
    return ''
  }
  const meal = entry.planMealId
    ? plan.content.meals.find((item) => item.id === entry.planMealId)
    : undefined
  const parts: string[] = []
  if (meal) {
    if (entry.actualCalories !== undefined) {
      const delta = entry.actualCalories - meal.targetCalories
      if (delta !== 0) parts.push(formatDeltaWithUnit(delta, 'kcal'))
    }
    if (entry.actualMacros) {
      const target = meal.targetMacros
      if (entry.actualMacros.protein !== undefined) {
        const delta = entry.actualMacros.protein - target.protein
        if (delta !== 0) parts.push(formatDeltaWithUnit(delta, 'P'))
      }
      if (entry.actualMacros.carbs !== undefined) {
        const delta = entry.actualMacros.carbs - target.carbs
        if (delta !== 0) parts.push(formatDeltaWithUnit(delta, 'C'))
      }
      if (entry.actualMacros.fat !== undefined) {
        const delta = entry.actualMacros.fat - target.fat
        if (delta !== 0) parts.push(formatDeltaWithUnit(delta, 'F'))
      }
    }
  }
  if (!meal) {
    if (entry.actualCalories !== undefined) parts.push(`${entry.actualCalories} kcal`)
    if (entry.actualMacros) {
      parts.push(
        `P ${entry.actualMacros.protein} C ${entry.actualMacros.carbs} F ${entry.actualMacros.fat}`,
      )
    }
  }
  return parts.join(' · ')
}

function itemName(plan: Plan, id: string, type: 'workout' | 'cardio' | 'meal'): string | null {
  if (type === 'meal') {
    if (isNutritionPlan(plan)) {
      const meal = plan.content.meals.find((item) => item.id === id)
      return meal?.name ?? null
    }
    return null
  }
  if (isWorkoutPlan(plan)) {
    const exercise = plan.content.exercises.find((item) => item.id === id)
    return exercise?.name ?? null
  }
  if (isCardioPlan(plan)) {
    const exercise = plan.content.exercises.find((item) => item.id === id)
    return exercise?.name ?? null
  }
  return null
}

function toChange(
  plan: Plan,
  type: 'workout' | 'cardio' | 'meal',
  id: string | undefined,
  name: string | undefined,
  status: 'as_planned' | 'changed',
  change: string,
  notes: string | undefined,
  logType: logType,
  index: number,
  coachNote?: string,
): CheckInChange | null {
  if (status === 'as_planned' && !notes) {
    return null
  }
  const base = { logType, entryIndex: index, coachNote }
  if (!id) {
    return {
      ...base,
      key: `free-${name ?? index ?? 'x'}`,
      name: name ?? 'Added item',
      existsInPlan: false,
      change,
      notes,
    }
  }
  const resolved = itemName(plan, id, type)
  return {
    ...base,
    key: id,
    name: resolved ?? 'Item removed from plan',
    existsInPlan: resolved !== null,
    change,
    notes,
  }
}

export function buildWorkoutChanges(plan: Plan, checkIn: CheckIn): CheckInChange[] {
  return (checkIn.workoutLog?.exercises ?? [])
    .map((entry, index) =>
      toChange(
        plan,
        'workout',
        entry.planExerciseId,
        entry.name,
        entry.status,
        workoutChange(plan, entry),
        entry.notes,
        'workout',
        index,
        entry.coachNote,
      ),
    )
    .filter((change): change is CheckInChange => change !== null)
}

export function buildCardioChanges(plan: Plan, checkIn: CheckIn): CheckInChange[] {
  return (checkIn.cardioLog?.exercises ?? [])
    .map((entry, index) =>
      toChange(
        plan,
        'cardio',
        entry.planExerciseId,
        entry.name,
        entry.status,
        cardioChange(plan, entry),
        entry.notes,
        'cardio',
        index,
        entry.coachNote,
      ),
    )
    .filter((change): change is CheckInChange => change !== null)
}

export function buildNutritionChanges(plan: Plan, checkIn: CheckIn): CheckInChange[] {
  return (checkIn.nutritionLog?.meals ?? [])
    .map((entry, index) =>
      toChange(
        plan,
        'meal',
        entry.planMealId,
        entry.name,
        entry.status,
        mealChange(plan, entry),
        entry.notes,
        'nutrition',
        index,
        entry.coachNote,
      ),
    )
    .filter((change): change is CheckInChange => change !== null)
}

export function buildCheckInChanges(plan: Plan, checkIn: CheckIn): CheckInChange[] {
  if (plan.type === 'workout') return buildWorkoutChanges(plan, checkIn)
  if (plan.type === 'nutrition') return buildNutritionChanges(plan, checkIn)
  return buildCardioChanges(plan, checkIn)
}

export function getChangedCount(plan: Plan, checkIn: CheckIn): number {
  return buildCheckInChanges(plan, checkIn).length
}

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
  itemName: (entry: T) => string | undefined,
  actuals: (entry: T) => ActualFields,
): void {
  entries.forEach((entry, index) => {
    const id = itemId(entry)
    const key = id ? `plan-${id}` : `free-${itemName(entry) ?? index}`
    const changeKey = id ?? `free-${itemName(entry) ?? index}`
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
