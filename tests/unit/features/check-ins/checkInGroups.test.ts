import { describe, expect, it } from 'vitest'
import type { CheckIn, Plan } from '@/data/types'
import {
  buildCheckInGroups,
  DELETED_PLAN_LABEL,
  getLoggedChangedCount,
  TYPE_LABELS,
  TYPE_ORDER,
} from '@/features/check-ins/checkInGroups'
import { firstItem } from '../../../helpers/collections'

function workoutPlan(id: string): Plan {
  return {
    id,
    coachId: 'coach-1',
    clientId: 'client-1',
    type: 'workout',
    title: 'Strength Block',
    subType: null,
    subSubType: null,
    tags: [],
    checkpointDate: null,
    checkInFrequency: 'weekly',
    isActive: true,
    content: { exercises: [{ id: 'ex-1', name: 'Squat', targetSets: 4, targetReps: 8 }] },
    createdAt: '2026-08-01T00:00:00.000Z',
  }
}

function checkIn(id: string, planId: string, changed = true): CheckIn {
  return {
    id,
    clientId: 'client-1',
    planId,
    date: '2026-08-03T12:00:00.000Z',
    source: 'client_submitted',
    reviewed: false,
    workoutLog: {
      exercises: [
        {
          planExerciseId: 'ex-1',
          status: changed ? 'changed' : 'as_planned',
          actualSets: 5,
          actualReps: 8,
          timestamp: '2026-08-03T12:00:00.000Z',
        },
      ],
    },
  }
}

describe('buildCheckInGroups', () => {
  it('groups a check-in whose plan was deleted by the log it carries', () => {
    const groups = buildCheckInGroups([checkIn('c-1', 'missing-plan')], new Map(), 'plan')

    const firstGroup = firstItem(groups)
    expect(firstGroup.type).toBe('workout')
    const firstEntry = firstItem(firstGroup.entries)
    expect(firstEntry.plan).toBeNull()
    expect(firstEntry.changes).toEqual([])
  })

  it('keeps the plan and its changes while the plan exists', () => {
    const plan = workoutPlan('plan-1')
    const groups = buildCheckInGroups([checkIn('c-2', plan.id)], new Map([[plan.id, plan]]), 'plan')

    const firstEntry = firstItem(firstItem(groups).entries)
    expect(firstEntry.plan).toBe(plan)
    expect(firstEntry.changes.length).toBeGreaterThan(0)
  })

  it('skips a check-in that has neither a plan nor a log', () => {
    const logless: CheckIn = {
      id: 'c-3',
      clientId: 'client-1',
      planId: 'missing-plan',
      date: '2026-08-03T12:00:00.000Z',
      source: 'client_submitted',
      reviewed: false,
    }
    expect(buildCheckInGroups([logless], new Map(), 'plan')).toEqual([])
  })
})

describe('check-in group constants', () => {
  it('keeps the workout, nutrition, cardio order and labels', () => {
    expect(TYPE_ORDER).toEqual(['workout', 'nutrition', 'cardio'])
    expect(TYPE_LABELS).toEqual({ workout: 'Workout', nutrition: 'Nutrition', cardio: 'Cardio' })
    expect(DELETED_PLAN_LABEL).toBe('(deleted)')
  })
})

describe('buildCheckInGroups ordering and comparison', () => {
  function datedCheckIn(
    id: string,
    planId: string,
    date: string,
    sets: number,
    reps: number,
  ): CheckIn {
    return {
      id,
      clientId: 'client-1',
      planId,
      date,
      source: 'client_submitted',
      reviewed: false,
      workoutLog: {
        exercises: [
          {
            planExerciseId: 'ex-1',
            status: 'changed',
            actualSets: sets,
            actualReps: reps,
            timestamp: date,
          },
        ],
      },
    }
  }

  it('orders groups by plan type and entries newest first', () => {
    const work = workoutPlan('plan-workout')
    const nutrition: Plan = {
      ...work,
      id: 'plan-nutrition',
      type: 'nutrition',
      content: {
        targetCalories: 2000,
        targetMacros: { protein: 150, carbs: 200, fat: 70 },
        targetWater: 3,
        meals: [],
      },
    }
    const cardio: Plan = {
      ...work,
      id: 'plan-cardio',
      type: 'cardio',
      content: { exercises: [] },
    }
    const plansById = new Map([
      [work.id, work],
      [nutrition.id, nutrition],
      [cardio.id, cardio],
    ])
    const older = datedCheckIn('c-old', work.id, '2026-08-01T12:00:00.000Z', 4, 8)
    const newer = datedCheckIn('c-new', work.id, '2026-08-03T12:00:00.000Z', 5, 8)
    const cardioCheckIn: CheckIn = {
      id: 'c-cardio',
      clientId: 'client-1',
      planId: cardio.id,
      date: '2026-08-02T12:00:00.000Z',
      source: 'client_submitted',
      reviewed: false,
      cardioLog: { exercises: [{ status: 'as_planned', timestamp: '2026-08-02T12:00:00.000Z' }] },
    }

    const groups = buildCheckInGroups([older, cardioCheckIn, newer], plansById, 'plan')

    expect(groups.map((group) => group.type)).toEqual(['workout', 'cardio'])
    const workoutGroup = firstItem(groups)
    expect(workoutGroup.entries.map((entry) => entry.checkIn.id)).toEqual(['c-new', 'c-old'])
  })

  it('builds changes against the passed comparison mode', () => {
    const plan = workoutPlan('plan-1')
    const plansById = new Map([[plan.id, plan]])
    const previous = datedCheckIn('c-prev', plan.id, '2026-08-01T12:00:00.000Z', 5, 8)
    const current = datedCheckIn('c-curr', plan.id, '2026-08-03T12:00:00.000Z', 4, 10)

    const planGroups = buildCheckInGroups([previous, current], plansById, 'plan')
    const planChange = firstItem(firstItem(planGroups).entries).changes[0]
    expect(planChange?.change).toBe('+2 reps')

    const previousGroups = buildCheckInGroups([previous, current], plansById, 'previous')
    const previousChange = firstItem(firstItem(previousGroups).entries).changes[0]
    expect(previousChange?.change).toBe('-1 set · +2 reps')
  })
})

describe('getLoggedChangedCount', () => {
  it('counts entries marked as changed without needing the plan', () => {
    expect(getLoggedChangedCount(checkIn('c-4', 'missing-plan'))).toBe(1)
    expect(getLoggedChangedCount(checkIn('c-5', 'missing-plan', false))).toBe(0)
  })
})
