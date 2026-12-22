import { clone } from './clone'
import { getDatabase } from './fixtures'
import type { Coach, Result } from './types'

function findCoach(coachId: string): Coach | undefined {
  return getDatabase().coaches.find((coach) => coach.id === coachId)
}

function requireCurrentCoach(): Coach {
  const coach = getDatabase().coaches[0]
  if (!coach) {
    throw new Error('Mocked coach is missing from the fixture database')
  }
  return coach
}

export function getCurrentCoach(): Coach {
  return clone(requireCurrentCoach())
}

export function updateCoachProfile(
  coachId: string,
  profile: Pick<Coach, 'name' | 'email' | 'bio' | 'photoUrl'>,
): Result<Coach, 'coach_not_found'> {
  const coach = findCoach(coachId)
  if (!coach) {
    return { success: false, reason: 'coach_not_found' }
  }

  coach.name = profile.name
  coach.email = profile.email

  if (profile.bio) {
    coach.bio = profile.bio
  } else {
    delete coach.bio
  }

  if (profile.photoUrl) {
    coach.photoUrl = profile.photoUrl
  } else {
    delete coach.photoUrl
  }

  return { success: true, data: clone(coach) }
}

export function setToastPopupsEnabled(
  coachId: string,
  enabled: boolean,
): Result<Coach, 'coach_not_found'> {
  const coach = findCoach(coachId)
  if (!coach) {
    return { success: false, reason: 'coach_not_found' }
  }

  coach.toastPopupsEnabled = enabled

  return { success: true, data: clone(coach) }
}
