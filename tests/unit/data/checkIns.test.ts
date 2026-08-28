import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import {
  getAllCheckIns,
  getCheckIns,
  logCheckIn,
  markCheckInReviewed,
  markClientCheckInsReviewed,
  updateCheckInItemCoachNote,
} from '@/data/checkIns'

describe('getCheckIns', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns all check-ins for a client, newest first', () => {
    const checkIns = getCheckIns(ids['client-1'])
    expect(checkIns).toHaveLength(4)
    const timestamps = checkIns.map((c) => new Date(c.date).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
  })

  it('filters by plan when provided', () => {
    const checkIns = getCheckIns(ids['client-1'], ids['plan-2'])
    expect(checkIns).toHaveLength(1)
    expect(checkIns[0]?.planId).toBe(ids['plan-2'])
  })

  it('returns an empty list for a client with no check-ins', () => {
    expect(getCheckIns(ids['client-5'])).toHaveLength(0)
  })
})

describe('getAllCheckIns', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns every check-in across the coach plans, newest first', () => {
    const checkIns = getAllCheckIns(ids['coach-1'])
    expect(checkIns).toHaveLength(11)
    const timestamps = checkIns.map((c) => new Date(c.date).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
  })

  it('returns an empty list for a coach with no plans', () => {
    expect(getAllCheckIns('00000000-0000-4000-8000-000000000099')).toHaveLength(0)
  })
})

describe('logCheckIn', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('adds a check-in scoped to the client and plan', () => {
    const checkIn = logCheckIn(ids['client-1'], ids['plan-1'], {
      date: '2026-07-01T00:00:00.000Z',
      source: 'coach_manual',
      reviewed: true,
      reviewedAt: '2026-07-01T00:05:00.000Z',
      workoutLog: {
        exercises: [
          {
            planExerciseId: '9f3a1000-0000-4000-8000-000000000001',
            status: 'as_planned',
            timestamp: '2026-07-01T12:00:00.000Z',
          },
        ],
      },
      coachNotes: 'Form solid.',
    })
    expect(checkIn.clientId).toBe(ids['client-1'])
    expect(checkIn.planId).toBe(ids['plan-1'])
    expect(checkIn.workoutLog).toEqual({
      exercises: [
        {
          planExerciseId: '9f3a1000-0000-4000-8000-000000000001',
          status: 'as_planned',
          timestamp: '2026-07-01T12:00:00.000Z',
        },
      ],
    })
    expect(getCheckIns(ids['client-1'], ids['plan-1'])).toHaveLength(4)
  })
})

describe('markCheckInReviewed', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('marks an unreviewed check-in as reviewed and stamps the time', () => {
    const result = markCheckInReviewed(ids['checkin-3'])
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.reviewed).toBe(true)
      expect(result.data.reviewedAt).toBeDefined()
    }
  })

  it('returns a typed failure when the check-in is missing', () => {
    const result = markCheckInReviewed('missing-checkin')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('checkin_not_found')
    }
  })
})

describe('markClientCheckInsReviewed', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('marks every unreviewed check-in for the client as reviewed', () => {
    const clientId = ids['client-1']
    const before = getCheckIns(clientId)
    expect(before.some((checkIn) => !checkIn.reviewed)).toBe(true)

    const marked = markClientCheckInsReviewed(clientId)
    expect(marked).toBeGreaterThan(0)

    const after = getCheckIns(clientId)
    expect(after.every((checkIn) => checkIn.reviewed)).toBe(true)
  })

  it('returns the number of newly marked check-ins', () => {
    const clientId = ids['client-1']
    const unreviewed = getCheckIns(clientId).filter((checkIn) => !checkIn.reviewed).length
    expect(markClientCheckInsReviewed(clientId)).toBe(unreviewed)
  })

  it('returns 0 when every check-in is already reviewed', () => {
    const clientId = ids['client-1']
    markClientCheckInsReviewed(clientId)
    expect(markClientCheckInsReviewed(clientId)).toBe(0)
  })

  it('touches nothing for a client with no check-ins', () => {
    const otherClient = ids['client-2']
    const countBefore = getCheckIns(otherClient).filter((checkIn) => !checkIn.reviewed).length
    const unaffected = markClientCheckInsReviewed('missing-client')
    expect(unaffected).toBe(0)
    expect(getCheckIns(ids['client-1']).filter((checkIn) => !checkIn.reviewed)).toHaveLength(2)
    expect(getCheckIns(otherClient).filter((checkIn) => !checkIn.reviewed)).toHaveLength(
      countBefore,
    )
  })

  it('leaves check-ins of other clients untouched', () => {
    markClientCheckInsReviewed(ids['client-1'])
    const otherClient = getCheckIns(ids['client-2'])
    expect(otherClient.some((checkIn) => !checkIn.reviewed)).toBe(true)
  })
})

describe('updateCheckInItemCoachNote', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('stores a coach note on the referenced workout log entry', () => {
    const result = updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Watch the knees')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.workoutLog?.exercises[0]?.coachNote).toBe('Watch the knees')
    }
  })

  it('stores a coach note on a nutrition meal entry', () => {
    const result = updateCheckInItemCoachNote(ids['checkin-4'], 'nutrition', 1, 'Too much rice')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.nutritionLog?.meals[1]?.coachNote).toBe('Too much rice')
    }
  })

  it('stores a coach note on a cardio exercise entry', () => {
    const result = updateCheckInItemCoachNote(ids['checkin-8'], 'cardio', 0, 'Longer next time')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.cardioLog?.exercises[0]?.coachNote).toBe('Longer next time')
    }
  })

  it('clears a coach note when saving an empty string', () => {
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Watch the knees')
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, '  ')
    const checkIn = getCheckIns(ids['client-1']).find((c) => c.id === ids['checkin-3'])
    expect(checkIn?.workoutLog?.exercises[0]?.coachNote).toBeUndefined()
  })

  it('returns a typed failure when the check-in is missing', () => {
    const result = updateCheckInItemCoachNote('missing-checkin', 'workout', 0, 'Note')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('checkin_not_found')
    }
  })
})
