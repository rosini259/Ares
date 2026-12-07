import type { SubscriptionOffer } from '../types'
import { coach } from './coach'
import { daysAgo } from './dates'

export const subscriptionOffers: SubscriptionOffer[] = [
  {
    id: 'c9a10000-0000-4000-8000-000000000001',
    coachId: coach.id,
    title: 'Weekly Kickstart',
    durationDays: 7,
    price: 49,
    description: 'Trial week for new clients — assess baseline and set goals.',
    createdAt: daysAgo(60),
  },
  {
    id: 'c9a10000-0000-4000-8000-000000000002',
    coachId: coach.id,
    title: 'Monthly Standard',
    durationDays: 30,
    price: 149,
    description: 'Standard monthly coaching including workout and nutrition plans.',
    createdAt: daysAgo(55),
  },
  {
    id: 'c9a10000-0000-4000-8000-000000000003',
    coachId: coach.id,
    title: '6-Week Shred',
    durationDays: 42,
    price: 199,
    description: 'Focused fat-loss block with twice-weekly check-ins.',
    createdAt: daysAgo(50),
  },
  {
    id: 'c9a10000-0000-4000-8000-000000000004',
    coachId: coach.id,
    title: '3-Month Transformation',
    durationDays: 90,
    price: 399,
    description: 'Quarterly package with weekly check-ins and progress tracking.',
    createdAt: daysAgo(45),
  },
  {
    id: 'c9a10000-0000-4000-8000-000000000005',
    coachId: coach.id,
    title: 'Elite Annual',
    durationDays: 365,
    price: 1299,
    description: 'Annual elite coaching with daily support.',
    createdAt: daysAgo(30),
  },
]
