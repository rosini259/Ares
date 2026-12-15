import { describe, expect, it } from 'vitest'
import type { CheckIn, Plan } from '@/data/types'
import { buildCheckInGroups, getLoggedChangedCount } from '@/features/check-ins/checkInGroups'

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

    expect(groups).toHaveLength(1)
    expect(groups[0].type).toBe('workout')
    expect(groups[0].entries[0].plan).toBeNull()
    expect(groups[0].entries[0].changes).toEqual([])
  })

  it('keeps the plan and its changes while the plan exists', () => {
    const plan = workoutPlan('plan-1')
    const groups = buildCheckInGroups([checkIn('c-2', plan.id)], new Map([[plan.id, plan]]), 'plan')

    expect(groups[0].entries[0].plan).toBe(plan)
    expect(groups[0].entries[0].changes.length).toBeGreaterThan(0)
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

describe('getLoggedChangedCount', () => {
  it('counts entries marked as changed without needing the plan', () => {
    expect(getLoggedChangedCount(checkIn('c-4', 'missing-plan'))).toBe(1)
    expect(getLoggedChangedCount(checkIn('c-5', 'missing-plan', false))).toBe(0)
  })
})
