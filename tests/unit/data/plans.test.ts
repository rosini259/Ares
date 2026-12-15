import { beforeEach, describe, expect, it } from 'vitest'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import {
  assignPlanToClient,
  createPlanTemplate,
  deletePlan,
  getPlanTemplates,
  getPlansForClient,
  updatePlan,
} from '@/data/plans'

describe('getPlanTemplates', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns only unassigned templates', () => {
    const templates = getPlanTemplates(ids['coach-1'])
    expect(templates).toHaveLength(3)
    expect(templates.every((template) => template.clientId === null)).toBe(true)
  })
})

describe('createPlanTemplate', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('creates an unassigned template carrying its content', () => {
    const template = createPlanTemplate(
      ids['coach-1'],
      'workout',
      'PPL Split',
      'ppl',
      'push',
      ['High-Protein'],
      {
        exercises: [{ id: 'test-ex-1', name: 'Squat', targetSets: 4, targetReps: 8 }],
      },
    )
    expect(template.clientId).toBeNull()
    expect(template.isActive).toBe(false)
    expect(template.subType).toBe('ppl')
    expect(template.subSubType).toBe('push')
    expect(template.tags).toEqual(['High-Protein'])
    expect(template.content).toEqual({
      exercises: [{ id: 'test-ex-1', name: 'Squat', targetSets: 4, targetReps: 8 }],
    })
  })
})

describe('updatePlan', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('updates the plan content in place', () => {
    const template = getPlanTemplates(ids['coach-1'])[0]
    const result = updatePlan(template!.id, 'New title', null, null, [], {
      exercises: [{ id: 'test-ex-2', name: 'Deadlift', targetSets: 5, targetReps: 5 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.title).toBe('New title')
      expect(result.data.content).toEqual({
        exercises: [{ id: 'test-ex-2', name: 'Deadlift', targetSets: 5, targetReps: 5 }],
      })
    }
  })

  it('updates title, subType, subSubType and tags', () => {
    const template = getPlanTemplates(ids['coach-1'])[0]
    const result = updatePlan(template!.id, 'Renamed', 'ppl', 'legs', ['VIP'], {
      exercises: [{ id: 'test-ex-3', name: 'Squat', targetSets: 4, targetReps: 8 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.title).toBe('Renamed')
      expect(result.data.subType).toBe('ppl')
      expect(result.data.subSubType).toBe('legs')
      expect(result.data.tags).toEqual(['VIP'])
    }
  })

  it('keeps an active plan active when it is edited', () => {
    const result = updatePlan(ids['plan-1'], 'Full Body Foundation', null, null, [], {
      exercises: [{ id: 'test-ex-4', name: 'Squat', targetSets: 5, targetReps: 5 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.isActive).toBe(true)
    }
  })

  it('keeps an inactive plan inactive when it is edited', () => {
    const result = updatePlan(ids['plan-10'], 'Old Strength Plan', null, null, [], {
      exercises: [{ id: 'test-ex-6', name: 'Squat', targetSets: 4, targetReps: 8 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.isActive).toBe(false)
      const workoutPlans = getPlansForClient(ids['client-1']).filter(
        (plan) => plan.type === 'workout',
      )
      expect(workoutPlans.filter((plan) => plan.isActive)).toHaveLength(1)
    }
  })

  it('keeps a template inactive when it is edited', () => {
    const template = getPlanTemplates(ids['coach-1'])[0]
    const result = updatePlan(template!.id, 'New title', null, null, [], {
      exercises: [{ id: 'test-ex-7', name: 'Squat', targetSets: 4, targetReps: 8 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.isActive).toBe(false)
    }
  })

  it('returns a typed failure when the plan is missing', () => {
    const result = updatePlan('missing-plan', 'X', null, null, [], {
      exercises: [{ id: 'test-ex-5', name: 'Squat', targetSets: 4, targetReps: 8 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('plan_not_found')
    }
  })
})

describe('assignPlanToClient', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('copies template content into a new assigned plan', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    const result = assignPlanToClient(
      template!.id,
      ids['client-8'],
      '2026-12-01T00:00:00.000Z',
      'weekly',
    )
    expect(result.success).toBe(true)
    if (!result.success) {
      return
    }
    const assigned = result.data
    expect(assigned.clientId).toBe(ids['client-8'])
    expect(assigned.checkpointDate).toBe('2026-12-01T00:00:00.000Z')
    expect(assigned.checkInFrequency).toBe('weekly')
    expect(assigned.isActive).toBe(true)
    expect(assigned.content).toEqual(template!.content)
    expect(assigned.subSubType).toBe(template!.subSubType)
  })

  it('does not modify the original template', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    const originalContent = structuredClone(template!.content)
    assignPlanToClient(template!.id, ids['client-8'], '2026-12-01T00:00:00.000Z', 'weekly')
    expect(template!.content).toEqual(originalContent)
  })

  it('returns a typed failure when the template is missing', () => {
    const result = assignPlanToClient(
      'missing-template',
      ids['client-1'],
      '2026-12-01T00:00:00.000Z',
      'weekly',
    )
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('template_not_found')
    }
  })

  it('keeps a single active plan per client and type', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    assignPlanToClient(template!.id, ids['client-1'], '2026-12-01T00:00:00.000Z', 'weekly')
    const plans = getPlansForClient(ids['client-1']).filter((p) => p.type === 'workout')
    expect(plans.filter((p) => p.isActive)).toHaveLength(1)
  })
})

describe('deletePlan', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('deletes a template without touching assigned client plans', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    const result = deletePlan(template!.id)
    expect(result.success).toBe(true)
    expect(getPlanTemplates(ids['coach-1']).some((t) => t.id === template!.id)).toBe(false)
    expect(getDatabase().plans.some((p) => p.id === template!.id)).toBe(false)
    expect(getPlansForClient(ids['client-1']).some((p) => p.title === 'Full Body Foundation')).toBe(
      true,
    )
  })

  it('deletes an assigned plan but keeps its check-ins', () => {
    const result = deletePlan(ids['plan-1'])
    expect(result.success).toBe(true)
    expect(getPlansForClient(ids['client-1']).some((p) => p.id === ids['plan-1'])).toBe(false)
    expect(getDatabase().plans.some((p) => p.id === ids['plan-1'])).toBe(false)
    const checkIns = getDatabase().checkIns.filter(
      (checkIn) => checkIn.clientId === ids['client-1'] && checkIn.planId === ids['plan-1'],
    )
    expect(checkIns.length).toBeGreaterThan(0)
  })

  it('fails with a typed result when the plan is missing', () => {
    const result = deletePlan('missing-plan')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('plan_not_found')
    }
  })
})
