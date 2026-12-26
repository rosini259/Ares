import { describe, expect, it } from 'vitest'
import type { CheckIn, Client, Plan } from '@/data/types'
import { buildClientSummaries } from '@/features/check-ins/checkInSummaries'
import { firstItem } from '../../../helpers/collections'

function client(id: string, createdAt = '2026-01-01T00:00:00.000Z'): Client {
  return {
    id,
    coachId: 'coach-1',
    name: `Client ${id}`,
    phone: '555-0100',
    email: `${id}@example.com`,
    isActive: true,
    tags: [],
    createdAt,
  }
}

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
    createdAt: '2026-08-01T00:00:00.000Z',
    content: { exercises: [{ id: 'ex-1', name: 'Squat', targetSets: 4, targetReps: 8 }] },
  }
}

function checkIn(overrides: Partial<CheckIn> & Pick<CheckIn, 'id' | 'clientId'>): CheckIn {
  return {
    planId: 'plan-1',
    date: '2026-08-03T12:00:00.000Z',
    source: 'client_submitted',
    reviewed: false,
    ...overrides,
  }
}

describe('buildClientSummaries', () => {
  it('groups check-ins per client with newest first and latest date', () => {
    const summaries = buildClientSummaries(
      [
        checkIn({ id: 'c-1', clientId: 'client-1', date: '2026-08-01T12:00:00.000Z' }),
        checkIn({ id: 'c-2', clientId: 'client-1', date: '2026-08-03T12:00:00.000Z' }),
      ],
      new Map(),
      new Map([['client-1', client('client-1')]]),
    )

    const summary = firstItem(summaries)
    expect(summary.checkIns.map((item) => item.id)).toEqual(['c-2', 'c-1'])
    expect(summary.latestDate).toBe('2026-08-03T12:00:00.000Z')
  })

  it('sorts summaries by latest activity, newest first', () => {
    const summaries = buildClientSummaries(
      [
        checkIn({ id: 'c-1', clientId: 'older', date: '2026-08-01T12:00:00.000Z' }),
        checkIn({ id: 'c-2', clientId: 'newer', date: '2026-08-05T12:00:00.000Z' }),
      ],
      new Map(),
      new Map([
        ['older', client('older')],
        ['newer', client('newer')],
      ]),
    )

    expect(summaries.map((summary) => summary.client.id)).toEqual(['newer', 'older'])
  })

  it('counts changes against the plan and falls back to logged changes when the plan is deleted', () => {
    const plan = workoutPlan('plan-1')
    const changedLog = {
      exercises: [
        {
          planExerciseId: 'ex-1',
          status: 'changed' as const,
          actualSets: 5,
          timestamp: '2026-08-03T12:00:00.000Z',
        },
      ],
    }
    const summaries = buildClientSummaries(
      [
        checkIn({ id: 'c-1', clientId: 'with-plan', workoutLog: changedLog }),
        checkIn({ id: 'c-2', clientId: 'deleted-plan', workoutLog: changedLog }),
      ],
      new Map([['plan-1', plan]]),
      new Map([
        ['with-plan', client('with-plan')],
        ['deleted-plan', client('deleted-plan')],
      ]),
    )

    const byClient = new Map(summaries.map((summary) => [summary.client.id, summary]))
    expect(byClient.get('with-plan')?.changedCount).toBe(1)
    expect(byClient.get('deleted-plan')?.changedCount).toBe(1)
  })

  it('marks a client with any unreviewed check-in and skips unknown clients', () => {
    const summaries = buildClientSummaries(
      [
        checkIn({ id: 'c-1', clientId: 'client-1', reviewed: true }),
        checkIn({ id: 'c-2', clientId: 'client-1', reviewed: false }),
        checkIn({ id: 'c-3', clientId: 'missing', reviewed: false }),
      ],
      new Map(),
      new Map([['client-1', client('client-1')]]),
    )

    expect(summaries).toHaveLength(1)
    expect(firstItem(summaries).hasUnreviewed).toBe(true)
  })
})
