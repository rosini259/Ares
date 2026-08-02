import { getDatabase } from './fixtures'
import type { Coach } from './types'

export function getCurrentCoach(): Coach {
  return getDatabase().coaches[0]
}
