import type { Coach } from '../types'
import { daysAgo } from './dates'
import { ids } from './ids'

export const coach: Coach = {
  id: ids['coach-1'],
  name: 'Coach Maya',
  email: 'maya@ares.test',
  photoUrl: undefined,
  bio: 'Strength and conditioning specialist with 8 years of experience.',
  subscriptionTier: 'pro',
  toastPopupsEnabled: true,
  createdAt: daysAgo(400),
}
