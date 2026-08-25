import { describe, expect, it, vi } from 'vitest'
import type { Plan } from '@/data/types'
import { getCheckInReviewStatus } from '@/features/check-ins/checkInCadence'

function planWithFrequency(frequency: Plan['checkInFrequency']): Plan {
  return {
    id: 'plan-x',
    coachId: 'coach-1',
    clientId: 'client-x',
    type: 'workout',
    title: 'X',
    subType: null,
    subSubType: null,
    tags: [],
    checkpointDate: null,
    checkInFrequency: frequency,
    isActive: true,
    createdAt: new Date().toISOString(),
    content: { exercises: [] },
  }
}

describe('getCheckInReviewStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-08-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('marks a plan with no check-in as due', () => {
    const plan = planWithFrequency('weekly')
    expect(getCheckInReviewStatus(plan, null)).toBe('due')
  })

  it('marks a weekly plan within 7 days as on track', () => {
    const plan = planWithFrequency('weekly')
    expect(getCheckInReviewStatus(plan, '2026-08-05T12:00:00Z')).toBe('on_track')
  })

  it('marks a weekly plan between one and two cadences as due', () => {
    const plan = planWithFrequency('weekly')
    expect(getCheckInReviewStatus(plan, '2026-08-01T12:00:00Z')).toBe('due')
  })

  it('marks a weekly plan beyond two cadences as overdue', () => {
    const plan = planWithFrequency('weekly')
    expect(getCheckInReviewStatus(plan, '2026-07-20T12:00:00Z')).toBe('overdue')
  })

  it('defaults to weekly when the plan has no frequency', () => {
    expect(getCheckInReviewStatus(planWithFrequency(null), '2026-08-08T12:00:00Z')).toBe('on_track')
  })

  it('uses the daily cadence for daily plans', () => {
    const plan = planWithFrequency('daily')
    expect(getCheckInReviewStatus(plan, '2026-08-06T12:00:00Z')).toBe('overdue')
  })
})
