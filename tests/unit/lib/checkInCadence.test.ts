import { describe, expect, it } from 'vitest'
import { CADENCE_DESCRIPTIONS, CADENCE_LABELS } from '@/lib/checkInCadence'
import type { CheckInFrequency } from '@/data/types'

const FREQUENCIES: CheckInFrequency[] = ['daily', 'weekly', 'monthly']

describe('CADENCE_LABELS', () => {
  it('labels every check-in frequency', () => {
    expect(CADENCE_LABELS).toEqual({
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
    })
  })
})

describe('CADENCE_DESCRIPTIONS', () => {
  it('explains what the coach verifies for each frequency', () => {
    expect(CADENCE_DESCRIPTIONS).toEqual({
      daily:
        "Verify the client logged and completed today's workout and nutrition correctly; fix plan issues if needed.",
      weekly:
        'Confirm the client did everything right over the past 7 days and is ready for the next week.',
      monthly: 'Confirm the client hit the estimated progress goal set for this period.',
    })
  })

  it('provides a non-empty description for every frequency', () => {
    for (const frequency of FREQUENCIES) {
      expect(CADENCE_DESCRIPTIONS[frequency].trim().length).toBeGreaterThan(0)
    }
  })
})
