import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '@/data/fixtures'
import { getCheckIns, logCheckIn } from '@/data/checkIns'

describe('getCheckIns', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns all check-ins for a client, newest first', () => {
    const checkIns = getCheckIns('client-1')
    expect(checkIns).toHaveLength(4)
    const timestamps = checkIns.map((c) => new Date(c.date).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
  })

  it('filters by plan when provided', () => {
    const checkIns = getCheckIns('client-1', 'plan-2')
    expect(checkIns).toHaveLength(1)
    expect(checkIns[0]?.planId).toBe('plan-2')
  })

  it('returns an empty list for a client with no check-ins', () => {
    expect(getCheckIns('client-5')).toHaveLength(0)
  })
})

describe('logCheckIn', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('adds a check-in scoped to the client and plan', () => {
    const checkIn = logCheckIn('client-1', 'plan-1', {
      date: '2026-07-01T00:00:00.000Z',
      workoutLog: [{ exerciseName: 'Squat', weight: 80, reps: 8, sets: 4 }],
      coachNotes: 'Form solid.',
    })
    expect(checkIn.clientId).toBe('client-1')
    expect(checkIn.planId).toBe('plan-1')
    expect(checkIn.workoutLog).toEqual([{ exerciseName: 'Squat', weight: 80, reps: 8, sets: 4 }])
    expect(getCheckIns('client-1', 'plan-1')).toHaveLength(4)
  })
})
