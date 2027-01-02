import { describe, expect, it } from 'vitest'
import type { CheckIn, Plan } from '@/data/types'
import { switchLanguage } from '@/i18n/i18n'
import { buildCheckInChanges, getChangedCount } from '@/features/check-ins/checkInDiff/builders'
import { buildWorkoutChanges } from '@/features/check-ins/checkInDiff/workout'
import { buildCardioChanges } from '@/features/check-ins/checkInDiff/cardio'
import { buildNutritionChanges } from '@/features/check-ins/checkInDiff/nutrition'
import { buildLastSessionChanges } from '@/features/check-ins/checkInDiff/lastSession'

const workoutPlan: Plan = {
  id: 'plan-x',
  coachId: 'coach-1',
  clientId: 'client-x',
  type: 'workout',
  title: 'Strength',
  subType: 'full body',
  subSubType: null,
  tags: [],
  checkpointDate: null,
  checkInFrequency: 'weekly',
  isActive: true,
  createdAt: new Date().toISOString(),
  content: {
    exercises: [
      { id: 'ex-1', name: 'Squat', targetSets: 4, targetReps: 8, restSeconds: 90 },
      { id: 'ex-2', name: 'Bench Press', targetSets: 3, targetReps: 10 },
    ],
  },
}

function workoutCheckIn(partial: Partial<CheckIn>): CheckIn {
  return {
    id: 'checkin-x',
    clientId: 'client-x',
    planId: 'plan-x',
    date: new Date().toISOString(),
    source: 'client_submitted',
    reviewed: false,
    ...partial,
  }
}

describe('buildWorkoutChanges', () => {
  it('shows delta-only changes against plan targets', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualWeight: 80,
            actualSets: 5,
            actualReps: 6,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildWorkoutChanges(workoutPlan, checkIn)
    expect(changes).toHaveLength(1)
    expect(changes[0]).toMatchObject({
      name: 'Squat',
      existsInPlan: true,
      change: '+1 set · -2 reps · 80 kg',
    })
  })

  it('omits dimensions that did not change', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-2',
            status: 'changed',
            actualSets: 3,
            actualReps: 12,
            actualWeight: 100,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildWorkoutChanges(workoutPlan, checkIn)
    expect(changes[0]?.change).toBe('+2 reps · 100 kg')
  })

  it('skips items done as planned without notes', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'as_planned',
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    expect(buildWorkoutChanges(workoutPlan, checkIn)).toHaveLength(0)
  })

  it('treats a note on an as-planned item as a change', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'as_planned',
            notes: 'Felt easy',
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildWorkoutChanges(workoutPlan, checkIn)
    expect(changes).toHaveLength(1)
    expect(changes[0]).toMatchObject({ name: 'Squat', change: '', notes: 'Felt easy' })
  })

  it('labels a missing plan item as removed', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-gone',
            status: 'changed',
            actualSets: 3,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildWorkoutChanges(workoutPlan, checkIn)
    expect(changes[0]).toMatchObject({ name: 'Item removed from plan', existsInPlan: false })
  })

  it('shows actuals for a free-form added item', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            name: 'Face Pull',
            status: 'changed',
            actualSets: 3,
            actualReps: 15,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildWorkoutChanges(workoutPlan, checkIn)
    expect(changes[0]).toMatchObject({
      name: 'Face Pull',
      existsInPlan: false,
      change: '3 sets · 15 reps',
    })
  })
})

describe('buildCardioChanges', () => {
  const cardioPlan: Plan = {
    ...workoutPlan,
    type: 'cardio',
    content: {
      exercises: [
        {
          id: 'cardio-1',
          name: 'Zone 2 Bike',
          durationSeconds: 2400,
          sets: 1,
          targetCalories: 250,
        },
      ],
    },
  }

  it('shows duration and calorie deltas for a changed session', () => {
    const checkIn = workoutCheckIn({
      cardioLog: {
        exercises: [
          {
            planExerciseId: 'cardio-1',
            status: 'changed',
            actualDurationSeconds: 2700,
            actualSets: 1,
            actualCaloriesBurned: 340,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildCardioChanges(cardioPlan, checkIn)
    expect(changes[0]?.change).toBe('+5:00 · +90 kcal')
  })
})

describe('buildNutritionChanges', () => {
  const nutritionPlan: Plan = {
    ...workoutPlan,
    type: 'nutrition',
    content: {
      targetCalories: 2000,
      targetMacros: { protein: 150, carbs: 200, fat: 70 },
      targetWater: 3,
      meals: [
        {
          id: 'meal-1',
          name: 'Breakfast',
          items: ['2 eggs'],
          targetCalories: 700,
          targetMacros: { protein: 40, carbs: 60, fat: 25 },
        },
      ],
    },
  }

  it('shows kcal and macro deltas for a changed meal', () => {
    const checkIn = workoutCheckIn({
      nutritionLog: {
        meals: [
          {
            planMealId: 'meal-1',
            status: 'changed',
            actualCalories: 800,
            actualMacros: { protein: 30, carbs: 65, fat: 25 },
            timestamp: new Date().toISOString(),
          },
        ],
        water: 3,
      },
    })
    const changes = buildNutritionChanges(nutritionPlan, checkIn)
    expect(changes[0]?.change).toBe('+100 kcal · -10 P · +5 C')
  })
})

describe('buildCheckInChanges', () => {
  it('routes to the right change builder by plan type', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [{ planExerciseId: 'ex-1', status: 'changed', actualReps: 6, timestamp: '' }],
      },
    })
    expect(buildCheckInChanges(workoutPlan, checkIn)[0]?.name).toBe('Squat')
  })
})

describe('getChangedCount', () => {
  it('counts changed rows and notes-bearing rows', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualWeight: 80,
            timestamp: new Date().toISOString(),
          },
          {
            planExerciseId: 'ex-2',
            status: 'as_planned',
            notes: 'Paused briefly',
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    expect(getChangedCount(workoutPlan, checkIn)).toBe(2)
  })
})

describe('change log source refs', () => {
  it('carries the log kind, entry index, and coach note onto each change', () => {
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualWeight: 80,
            notes: undefined,
            coachNote: 'Watch depth',
            timestamp: new Date().toISOString(),
          },
          {
            name: 'Face Pull',
            status: 'changed',
            actualSets: 3,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    })
    const changes = buildWorkoutChanges(workoutPlan, checkIn)
    expect(changes).toHaveLength(2)
    expect(changes[0]).toMatchObject({
      key: 'ex-1',
      logType: 'workout',
      entryIndex: 0,
      coachNote: 'Watch depth',
    })
    expect(changes[1]).toMatchObject({
      key: 'free-Face Pull',
      logType: 'workout',
      entryIndex: 1,
      coachNote: undefined,
    })
  })
})

describe('buildLastSessionChanges', () => {
  it('diffs each workout entry against the previous entry for the same item', () => {
    const earlier = workoutCheckIn({
      id: 'checkin-a',
      date: '2026-07-01T12:00:00.000Z',
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualWeight: 60,
            actualReps: 10,
            timestamp: '2026-07-01T12:00:00.000Z',
          },
        ],
      },
    })
    const later = workoutCheckIn({
      id: 'checkin-b',
      date: '2026-07-03T12:00:00.000Z',
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualWeight: 62.5,
            actualReps: 8,
            timestamp: '2026-07-03T12:00:00.000Z',
          },
        ],
      },
    })
    const result = buildLastSessionChanges([later, earlier])
    expect(result.get('checkin-b:ex-1')).toBe('-2 reps · +2.5 kg')
  })

  it('returns no comparison for an item with no earlier recording', () => {
    const only = workoutCheckIn({
      id: 'checkin-a',
      date: '2026-07-01T12:00:00.000Z',
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualWeight: 60,
            timestamp: '2026-07-01T12:00:00.000Z',
          },
        ],
      },
    })
    expect(buildLastSessionChanges([only]).size).toBe(0)
  })
})

describe('localized check-in changes', () => {
  it('formats workout deltas with Arabic units and Arabic-Indic digits', async () => {
    await switchLanguage('ar')
    const checkIn = workoutCheckIn({
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualSets: 5,
            actualReps: 10,
            actualWeight: 82.5,
            timestamp: '2026-07-01T12:00:00.000Z',
          },
        ],
      },
    })
    const [change] = buildWorkoutChanges(workoutPlan, checkIn)
    expect(change?.change).toBe('+١ مجموعة · +٢ تكرارين · ٨٢.٥ كجم')
  })
})
