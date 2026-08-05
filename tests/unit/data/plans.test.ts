import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import {
  assignPlanToClient,
  createPlanTemplate,
  deletePlanVersion,
  editPlanTemplate,
  getPlanTemplates,
  getPlanVersions,
  getPlansForClient,
  saveNewPlanVersion,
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

  it('creates a template with a first version', () => {
    const template = createPlanTemplate(ids['coach-1'], 'workout', 'PPL Split', {
      exercises: [{ name: 'Squat', targetSets: 4, targetReps: 8 }],
    })
    expect(template.clientId).toBeNull()
    expect(template.isActive).toBe(false)
    const versions = getPlanVersions(template.id)
    expect(versions).toHaveLength(1)
    expect(versions[0]?.versionNumber).toBe(1)
  })
})

describe('editPlanTemplate', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('updates the template content in place', () => {
    const template = getPlanTemplates(ids['coach-1'])[0]
    editPlanTemplate(template!.id, {
      exercises: [{ name: 'Deadlift', targetSets: 5, targetReps: 5 }],
    })
    const versions = getPlanVersions(template!.id)
    expect(versions).toHaveLength(1)
    expect(versions[0]?.content).toEqual({
      exercises: [{ name: 'Deadlift', targetSets: 5, targetReps: 5 }],
    })
  })
})

describe('assignPlanToClient', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('copies template content into a new assigned plan', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    const assigned = assignPlanToClient(
      template!.id,
      ids['client-8'],
      '2026-12-01T00:00:00.000Z',
      'weekly',
    )
    expect(assigned.clientId).toBe(ids['client-8'])
    expect(assigned.checkpointDate).toBe('2026-12-01T00:00:00.000Z')
    expect(assigned.checkInFrequency).toBe('weekly')
    expect(assigned.isActive).toBe(true)
    expect(getPlanVersions(assigned.id)).toHaveLength(1)
  })

  it('does not modify the original template', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    const originalVersions = getPlanVersions(template!.id)
    assignPlanToClient(template!.id, ids['client-8'], '2026-12-01T00:00:00.000Z', 'weekly')
    expect(getPlanVersions(template!.id)).toEqual(originalVersions)
  })

  it('keeps a single active plan per client and type', () => {
    const template = getPlanTemplates(ids['coach-1']).find((t) => t.type === 'workout')
    assignPlanToClient(template!.id, ids['client-1'], '2026-12-01T00:00:00.000Z', 'weekly')
    const plans = getPlansForClient(ids['client-1']).filter((p) => p.type === 'workout')
    expect(plans.filter((p) => p.isActive)).toHaveLength(1)
  })
})

describe('saveNewPlanVersion', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('adds a new version with the next number', () => {
    const result = saveNewPlanVersion(ids['plan-1'], {
      exercises: [{ name: 'Squat', targetSets: 5, targetReps: 5 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.version.versionNumber).toBe(2)
      expect(getPlanVersions(ids['plan-1'])).toHaveLength(2)
    }
  })

  it('fails when the 3-version cap is reached', () => {
    const result = saveNewPlanVersion(ids['plan-3'], {
      exercises: [{ name: 'Squat', targetSets: 4, targetReps: 6 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('version_cap_reached')
    }
    expect(getPlanVersions(ids['plan-3'])).toHaveLength(3)
  })
})

describe('deletePlanVersion', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('deletes a non-last version', () => {
    deletePlanVersion(ids['version-plan-3-1'])
    const remaining = getPlanVersions(ids['plan-3'])
    expect(remaining).toHaveLength(2)
    expect(remaining.every((v) => v.id !== ids['version-plan-3-1'])).toBe(true)
  })

  it('fails with a typed result when deleting the last version', () => {
    const result = deletePlanVersion(ids['version-plan-1-1'])
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('last_version')
    }
  })
})
