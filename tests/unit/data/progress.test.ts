import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import {
  addBodyMeasurement,
  addProgressPhoto,
  getBodyMeasurements,
  getComplianceRate,
  getProgressPhotos,
} from '@/data/progress'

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

describe('getComplianceRate', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('computes a rate from completed over expected check-ins', () => {
    const rate = getComplianceRate(ids['client-1'], 'workout', 'week')
    expect(rate.completed).toBeGreaterThanOrEqual(0)
    expect(rate.expected).toBeGreaterThan(0)
    expect(rate.rate).toBeGreaterThanOrEqual(0)
    expect(rate.rate).toBeLessThanOrEqual(1)
  })

  it('returns zero when the client has no active plan of that type', () => {
    const rate = getComplianceRate(ids['client-8'], 'cardio', 'week')
    expect(rate).toEqual({ completed: 0, expected: 0, rate: 0 })
  })
})
