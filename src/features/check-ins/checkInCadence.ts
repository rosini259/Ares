import type { CheckInFrequency } from '@/data/types'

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
