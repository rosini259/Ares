import type { CheckInFrequency, Plan } from '@/data/types'

export const CADENCE_DESCRIPTIONS: Record<CheckInFrequency, string> = {
  daily:
    "Verify the client logged and completed today's workout and nutrition correctly; fix plan issues if needed.",
  weekly:
    'Confirm the client did everything right over the past 7 days and is ready for the next week.',
  monthly: 'Confirm the client hit the estimated progress goal set for this period.',
}

export const CADENCE_LABELS: Record<CheckInFrequency, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
}

export type CheckInReviewStatus = 'on_track' | 'due' | 'overdue'

const CADENCE_DAYS: Record<CheckInFrequency, number> = { daily: 1, weekly: 7, monthly: 30 } as const
const DAY_MS = 86_400_000 as const

export function getCheckInReviewStatus(
  plan: Plan,
  latestCheckInDate: string | null,
): CheckInReviewStatus {
  const cadenceDays = CADENCE_DAYS[plan.checkInFrequency ?? 'weekly']
  if (!latestCheckInDate) {
    return 'due'
  }
  const sinceMs = Date.now() - new Date(latestCheckInDate).getTime()
  if (sinceMs <= cadenceDays * DAY_MS) {
    return 'on_track'
  }
  if (sinceMs <= cadenceDays * DAY_MS * 2) {
    return 'due'
  }
  return 'overdue'
}
