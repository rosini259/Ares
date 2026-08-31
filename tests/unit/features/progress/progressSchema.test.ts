import { describe, expect, it } from 'vitest'
import { bodyMeasurementFormSchema, progressPhotoFormSchema } from '@/lib/validation/progress'

describe('progressPhotoFormSchema', () => {
  it('accepts a valid photo entry', () => {
    expect(
      progressPhotoFormSchema.safeParse({
        imageUrl: '/fixtures/photos/new.jpg',
        date: '2026-08-10',
        notes: 'Front',
      }).success,
    ).toBe(true)
  })

  it('accepts without notes', () => {
    expect(
      progressPhotoFormSchema.safeParse({
        imageUrl: '/fixtures/photos/new.jpg',
        date: '2026-08-10',
      }).success,
    ).toBe(true)
  })

  it('rejects a blank image url', () => {
    const result = progressPhotoFormSchema.safeParse({ imageUrl: '   ', date: '2026-08-10' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'imageUrl')).toBe(true)
    }
  })

  it('rejects a missing date', () => {
    const result = progressPhotoFormSchema.safeParse({ imageUrl: '/a.jpg', date: '' })
    expect(result.success).toBe(false)
  })

  it('rejects a malformed date', () => {
    const result = progressPhotoFormSchema.safeParse({ imageUrl: '/a.jpg', date: '10/08/2026' })
    expect(result.success).toBe(false)
  })
})

describe('bodyMeasurementFormSchema', () => {
  it('accepts a single measurement with date', () => {
    const result = bodyMeasurementFormSchema.safeParse({ date: '2026-08-10', waist: '80' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.waist).toBe(80)
    }
  })

  it('accepts numeric values and coerces strings', () => {
    const result = bodyMeasurementFormSchema.safeParse({
      date: '2026-08-10',
      chest: '92.5',
      hips: 96,
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.chest).toBe(92.5)
      expect(result.data.hips).toBe(96)
    }
  })

  it('accepts empty strings as undefined', () => {
    const result = bodyMeasurementFormSchema.safeParse({
      date: '2026-08-10',
      waist: '',
      chest: '88',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.waist).toBeUndefined()
      expect(result.data.chest).toBe(88)
    }
  })

  it('rejects when no measurement is provided', () => {
    const result = bodyMeasurementFormSchema.safeParse({ date: '2026-08-10' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'waist')).toBe(true)
    }
  })

  it('rejects a missing date', () => {
    const result = bodyMeasurementFormSchema.safeParse({ date: '', waist: 80 })
    expect(result.success).toBe(false)
  })

  it('rejects a malformed date', () => {
    const result = bodyMeasurementFormSchema.safeParse({ date: '08-10-2026', waist: 80 })
    expect(result.success).toBe(false)
  })

  it('rejects negative values', () => {
    const result = bodyMeasurementFormSchema.safeParse({ date: '2026-08-10', waist: -5 })
    expect(result.success).toBe(false)
  })
})
