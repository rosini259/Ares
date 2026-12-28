import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import {
  addBodyMeasurement,
  addProgressPhoto,
  getBodyMeasurements,
  getComplianceRate,
  getProgressPhotos,
} from '@/data/progress'
import { assignPlanToClient } from '@/data/plans'
import { logCheckIn } from '@/data/checkIns'
import { daysAgo, daysFromNow } from '@/data/fixtures/dates'

describe('getProgressPhotos', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns photos in chronological order', () => {
    const photos = getProgressPhotos(ids['client-1'])
    expect(photos).toHaveLength(3)
    const dates = photos.map((p) => new Date(p.date).getTime())
    expect([...dates].sort((a, b) => a - b)).toEqual(dates)
  })
})

describe('addProgressPhoto', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('adds a photo with mocked path and date', () => {
    const photo = addProgressPhoto(
      ids['client-1'],
      '/fixtures/photos/new.jpg',
      '2026-08-01T00:00:00.000Z',
    )
    expect(photo.clientId).toBe(ids['client-1'])
    expect(photo.imageUrl).toBe('/fixtures/photos/new.jpg')
    expect(getProgressPhotos(ids['client-1'])).toHaveLength(4)
  })
})

describe('getBodyMeasurements', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns measurements in chronological order', () => {
    const measurements = getBodyMeasurements(ids['client-1'])
    expect(measurements).toHaveLength(3)
    const dates = measurements.map((m) => new Date(m.date).getTime())
    expect([...dates].sort((a, b) => a - b)).toEqual(dates)
  })
})

describe('addBodyMeasurement', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('adds a measurement scoped to the client', () => {
    const measurement = addBodyMeasurement(ids['client-1'], {
      date: '2026-08-01T00:00:00.000Z',
      waist: 74,
      chest: 95,
    })
    expect(measurement.clientId).toBe(ids['client-1'])
    expect(measurement.waist).toBe(74)
    expect(getBodyMeasurements(ids['client-1'])).toHaveLength(4)
  })
})

function logPlannedWorkoutCheckIn(clientId: string, planId: string, date: string) {
  return logCheckIn(clientId, planId, {
    date,
    source: 'client_submitted',
    reviewed: false,
    workoutLog: {
      exercises: [{ status: 'as_planned', timestamp: date }],
    },
  })
}

describe('getComplianceRate', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('computes adherence and cadence for a fixture client', () => {
    const result = getComplianceRate(ids['client-1'], 'workout', 'month')
    expect(result.adherence.completed).toBe(6)
    expect(result.adherence.expected).toBe(9)
    expect(result.adherence.rate).toBeCloseTo(6 / 9)
    expect(result.cadence.completed).toBe(3)
    expect(result.cadence.expected).toBeGreaterThanOrEqual(4)
    expect(result.cadence.rate).toBeCloseTo(result.cadence.completed / result.cadence.expected)
  })

  it('returns zeroed metrics when the client has no active plan of that type', () => {
    const result = getComplianceRate(ids['client-8'], 'cardio', 'week')
    expect(result).toEqual({
      adherence: { completed: 0, expected: 0, rate: 0 },
      cadence: { completed: 0, expected: 0, rate: 0 },
    })
  })

  it('counts due periods from the plan start date', () => {
    const assigned = assignPlanToClient(
      ids['template-cardio'],
      ids['client-6'],
      daysFromNow(10),
      'daily',
    )
    if (!assigned.success) {
      throw new Error('expected assignment to succeed')
    }
    const result = getComplianceRate(ids['client-6'], 'cardio', 'week')
    expect(result.cadence.expected).toBe(1)
    expect(result.cadence.completed).toBe(0)
  })

  it('counts a day as one cadence period even with multiple check-ins', () => {
    const assigned = assignPlanToClient(
      ids['template-workout'],
      ids['client-6'],
      daysFromNow(10),
      'weekly',
    )
    if (!assigned.success) {
      throw new Error('expected assignment to succeed')
    }
    const today = new Date().toISOString()
    logPlannedWorkoutCheckIn(ids['client-6'], assigned.data.id, today)
    logPlannedWorkoutCheckIn(ids['client-6'], assigned.data.id, today)
    const result = getComplianceRate(ids['client-6'], 'workout', 'week')
    expect(result.cadence.completed).toBe(1)
    expect(result.cadence.expected).toBe(1)
    expect(result.adherence.completed).toBe(2)
    expect(result.adherence.expected).toBe(2)
  })

  it('shows cadence due periods for daily, weekly and monthly frequencies', () => {
    const daily = assignPlanToClient(
      ids['template-cardio'],
      ids['client-6'],
      daysFromNow(10),
      'daily',
    )
    if (!daily.success) {
      throw new Error('expected assignment to succeed')
    }
    expect(getComplianceRate(ids['client-6'], 'cardio', 'week').cadence.expected).toBe(1)

    const weekly = assignPlanToClient(
      ids['template-workout'],
      ids['client-6'],
      daysFromNow(10),
      'weekly',
    )
    if (!weekly.success) {
      throw new Error('expected assignment to succeed')
    }
    expect(getComplianceRate(ids['client-6'], 'workout', 'week').cadence.expected).toBe(1)

    const monthly = assignPlanToClient(
      ids['template-nutrition'],
      ids['client-6'],
      daysFromNow(10),
      'monthly',
    )
    if (!monthly.success) {
      throw new Error('expected assignment to succeed')
    }
    expect(getComplianceRate(ids['client-6'], 'nutrition', 'month').cadence.expected).toBe(1)
  })

  it('computes compliance for the 90-day window', () => {
    const result = getComplianceRate(ids['client-3'], 'cardio', '90day')
    expect(result.cadence.expected).toBe(90)
    expect(result.cadence.completed).toBe(1)
    expect(result.cadence.rate).toBeCloseTo(1 / 90)
    expect(result.adherence.completed).toBe(0)
    expect(result.adherence.expected).toBe(1)
    expect(result.adherence.rate).toBe(0)
  })

  it('limits cadence and adherence to check-ins inside the selected window', () => {
    logCheckIn(ids['client-3'], ids['plan-5'], {
      date: daysAgo(10),
      source: 'client_submitted',
      reviewed: false,
      cardioLog: { exercises: [{ status: 'as_planned', timestamp: daysAgo(10) }] },
    })
    const week = getComplianceRate(ids['client-3'], 'cardio', 'week')
    expect(week.cadence.expected).toBe(7)
    expect(week.cadence.completed).toBe(1)
    expect(week.adherence.completed).toBe(0)
    expect(week.adherence.expected).toBe(1)
    const month = getComplianceRate(ids['client-3'], 'cardio', 'month')
    expect(month.cadence.expected).toBe(30)
    expect(month.cadence.completed).toBe(2)
  })
})
