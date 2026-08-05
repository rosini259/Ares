import { describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import { getCurrentCoach } from '@/data/coach'

describe('getCurrentCoach', () => {
  it('returns the seeded coach', () => {
    resetDatabase()
    const coach = getCurrentCoach()
    expect(coach.id).toBe(ids['coach-1'])
    expect(coach.name).toBe('Coach Maya')
    expect(coach.subscriptionTier).toBe('pro')
  })
})
