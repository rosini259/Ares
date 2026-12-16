import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import { getCurrentCoach, setToastPopupsEnabled, updateCoachProfile } from '@/data/coach'

describe('getCurrentCoach', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the seeded coach', () => {
    const coach = getCurrentCoach()
    expect(coach.id).toBe(ids['coach-1'])
    expect(coach.name).toBe('Coach Maya')
    expect(coach.subscriptionTier).toBe('pro')
    expect(coach.toastPopupsEnabled).toBe(true)
  })

  it('returns a fresh copy that does not stay stale after a mutation', () => {
    const snapshot = getCurrentCoach()

    setToastPopupsEnabled(ids['coach-1'], false)

    expect(snapshot.toastPopupsEnabled).toBe(true)
    expect(getCurrentCoach().toastPopupsEnabled).toBe(false)
  })
})

describe('updateCoachProfile', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('updates the name, email, bio and photo', () => {
    const result = updateCoachProfile(ids['coach-1'], {
      name: 'Coach Mina',
      email: 'mina@ares.test',
      bio: 'Nutrition coach.',
      photoUrl: 'data:image/png;base64,abc',
    })

    expect(result.success).toBe(true)
    const coach = getCurrentCoach()
    expect(coach.name).toBe('Coach Mina')
    expect(coach.email).toBe('mina@ares.test')
    expect(coach.bio).toBe('Nutrition coach.')
    expect(coach.photoUrl).toBe('data:image/png;base64,abc')
  })

  it('removes the bio and photo when they are cleared', () => {
    updateCoachProfile(ids['coach-1'], {
      name: 'Coach Maya',
      email: 'maya@ares.test',
      bio: 'Temporary bio.',
      photoUrl: 'data:image/png;base64,abc',
    })

    updateCoachProfile(ids['coach-1'], {
      name: 'Coach Maya',
      email: 'maya@ares.test',
      bio: undefined,
      photoUrl: undefined,
    })

    expect(getCurrentCoach().bio).toBeUndefined()
    expect(getCurrentCoach().photoUrl).toBeUndefined()
  })

  it('fails with a typed result when the coach is missing', () => {
    const result = updateCoachProfile('missing-coach', {
      name: 'Coach Mina',
      email: 'mina@ares.test',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('coach_not_found')
    }
  })
})

describe('setToastPopupsEnabled', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('turns popups off and back on', () => {
    const disabled = setToastPopupsEnabled(ids['coach-1'], false)
    expect(disabled.success).toBe(true)
    expect(getCurrentCoach().toastPopupsEnabled).toBe(false)

    setToastPopupsEnabled(ids['coach-1'], true)
    expect(getCurrentCoach().toastPopupsEnabled).toBe(true)
  })

  it('fails with a typed result when the coach is missing', () => {
    const result = setToastPopupsEnabled('missing-coach', false)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('coach_not_found')
    }
  })
})
