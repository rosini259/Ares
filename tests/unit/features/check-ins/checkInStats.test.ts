import { describe, expect, it } from 'vitest'
import type { CheckIn } from '@/data/types'
import {
  getBodyWeightDeltaPoints,
  getBodyWeightPoints,
  getCheckInStreak,
  getLatestBodyWeight,
  getWeightChange,
} from '@/features/check-ins/checkInStats'

function checkIn(id: string, date: string, bodyWeight?: number): CheckIn {
  return {
    id,
    clientId: 'client-x',
    planId: 'plan-x',
    date,
    source: 'client_submitted',
    reviewed: false,
    nutritionLog: bodyWeight !== undefined ? { meals: [], water: 3, bodyWeight } : undefined,
  }
}

describe('getCheckInStreak', () => {
  it('counts consecutive days back from the most recent check-in', () => {
    const checkIns = [
      checkIn('a', '2026-08-01T12:00:00.000Z'),
      checkIn('b', '2026-08-02T12:00:00.000Z'),
      checkIn('c', '2026-08-03T12:00:00.000Z'),
    ]
    expect(getCheckInStreak(checkIns)).toBe(3)
  })

  it('stops at the first gap even if earlier check-ins are consecutive', () => {
    const checkIns = [
      checkIn('a', '2026-08-01T12:00:00.000Z'),
      checkIn('b', '2026-08-02T12:00:00.000Z'),
      checkIn('c', '2026-08-06T12:00:00.000Z'),
      checkIn('d', '2026-08-07T12:00:00.000Z'),
    ]
    expect(getCheckInStreak(checkIns)).toBe(2)
  })

  it('counts multiple check-ins on the same day once', () => {
    const checkIns = [
      checkIn('a', '2026-08-02T08:00:00.000Z'),
      checkIn('b', '2026-08-02T18:00:00.000Z'),
      checkIn('c', '2026-08-03T12:00:00.000Z'),
    ]
    expect(getCheckInStreak(checkIns)).toBe(2)
  })

  it('counts consecutive calendar days even when the day is 25 hours long', () => {
    expect(new Date(2026, 9, 29).getTimezoneOffset()).not.toBe(
      new Date(2026, 9, 30).getTimezoneOffset(),
    )
    const checkIns = [
      checkIn('a', new Date(2026, 9, 29, 0, 30).toISOString()),
      checkIn('b', new Date(2026, 9, 30, 1, 30).toISOString()),
    ]
    expect(getCheckInStreak(checkIns)).toBe(2)
  })

  it('counts consecutive calendar days even when the day is 23 hours long', () => {
    expect(new Date(2026, 3, 23).getTimezoneOffset()).not.toBe(
      new Date(2026, 3, 24).getTimezoneOffset(),
    )
    const checkIns = [
      checkIn('a', new Date(2026, 3, 23, 23, 30).toISOString()),
      checkIn('b', new Date(2026, 3, 24, 1, 30).toISOString()),
    ]
    expect(getCheckInStreak(checkIns)).toBe(2)
  })

  it('breaks the streak on a skipped calendar day even when the timestamps are close', () => {
    const checkIns = [
      checkIn('a', new Date(2026, 8, 1, 23, 30).toISOString()),
      checkIn('b', new Date(2026, 8, 3, 0, 30).toISOString()),
    ]
    expect(getCheckInStreak(checkIns)).toBe(1)
  })

  it('returns 0 when there are no check-ins', () => {
    expect(getCheckInStreak([])).toBe(0)
  })
})

describe('body weight helpers', () => {
  const checkIns = [
    checkIn('a', '2026-08-03T12:00:00.000Z', 70),
    checkIn('b', '2026-08-01T12:00:00.000Z', 71.5),
    checkIn('c', '2026-08-02T12:00:00.000Z'), // no weight recorded
  ]

  it('returns only check-ins with a body weight, ascending by date', () => {
    expect(getBodyWeightPoints(checkIns)).toEqual([
      { date: '2026-08-01T12:00:00.000Z', weight: 71.5 },
      { date: '2026-08-03T12:00:00.000Z', weight: 70 },
    ])
  })

  it('ignores a nutrition log without a body weight', () => {
    const withoutWeight: CheckIn = {
      ...checkIn('d', '2026-08-04T12:00:00.000Z'),
      nutritionLog: { meals: [], water: 3 },
    }
    expect(getBodyWeightPoints([...checkIns, withoutWeight])).toHaveLength(2)
  })

  it('returns the most recent body weight', () => {
    expect(getLatestBodyWeight(checkIns)).toBe(70)
  })

  it('returns null when no weight was recorded', () => {
    expect(getLatestBodyWeight([])).toBeNull()
  })

  it('returns the difference between the latest and first weight', () => {
    expect(getWeightChange(checkIns)).toBe(-1.5)
  })

  it('returns null until at least two weights are recorded', () => {
    expect(getWeightChange([checkIn('a', '2026-08-01T12:00:00.000Z', 70)])).toBeNull()
  })
})

describe('getBodyWeightDeltaPoints', () => {
  it('diffs each reading against the previous one, with null for the first', () => {
    const checkIns = [
      checkIn('a', '2026-08-01T12:00:00.000Z', 70),
      checkIn('b', '2026-08-03T12:00:00.000Z', 69.6),
      checkIn('c', '2026-08-05T12:00:00.000Z', 70.1),
    ]
    expect(getBodyWeightDeltaPoints(checkIns)).toEqual([
      { date: '2026-08-01T12:00:00.000Z', delta: null },
      { date: '2026-08-03T12:00:00.000Z', delta: -0.4 },
      { date: '2026-08-05T12:00:00.000Z', delta: 0.5 },
    ])
  })

  it('rounds deltas to one decimal place', () => {
    const checkIns = [
      checkIn('a', '2026-08-01T12:00:00.000Z', 70),
      checkIn('b', '2026-08-03T12:00:00.000Z', 70.14),
    ]
    expect(getBodyWeightDeltaPoints(checkIns)[1]?.delta).toBe(0.1)
  })

  it('returns an empty array when no weight was recorded', () => {
    expect(getBodyWeightDeltaPoints([])).toEqual([])
  })

  it('returns a single null-delta point when only one weight exists', () => {
    expect(getBodyWeightDeltaPoints([checkIn('a', '2026-08-01T12:00:00.000Z', 70)])).toEqual([
      { date: '2026-08-01T12:00:00.000Z', delta: null },
    ])
  })
})
