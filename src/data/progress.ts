import { createId, getDatabase } from './fixtures'
import type { BodyMeasurement, ProgressPhoto } from './types'

export function getProgressPhotos(clientId: string): ProgressPhoto[] {
  return getDatabase()
    .progressPhotos.filter((photo) => photo.clientId === clientId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export function addProgressPhoto(
  clientId: string,
  imageUrl: string,
  date: string,
  notes?: string,
): ProgressPhoto {
  const photo: ProgressPhoto = {
    id: createId('photo'),
    clientId,
    imageUrl,
    date,
    notes,
  }
  getDatabase().progressPhotos.push(photo)
  return photo
}

export function getBodyMeasurements(clientId: string): BodyMeasurement[] {
  return getDatabase()
    .bodyMeasurements.filter((measurement) => measurement.clientId === clientId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export function addBodyMeasurement(
  clientId: string,
  data: Omit<BodyMeasurement, 'id' | 'clientId'>,
): BodyMeasurement {
  const measurement: BodyMeasurement = {
    ...data,
    id: createId('measure'),
    clientId,
  }
  getDatabase().bodyMeasurements.push(measurement)
  return measurement
}

const PERIOD_DAYS = { week: 7, month: 30, '90day': 90 } as const

function frequencyDaysPerCheckIn(frequency: 'daily' | 'weekly' | 'monthly'): number {
  if (frequency === 'daily') return 1
  if (frequency === 'weekly') return 7
  return 30
}

export function getComplianceRate(
  clientId: string,
  planType: 'workout' | 'nutrition' | 'cardio',
  period: keyof typeof PERIOD_DAYS,
): { completed: number; expected: number; rate: number } {
  const database = getDatabase()
  const plan = database.plans.find(
    (p) => p.clientId === clientId && p.type === planType && p.isActive,
  )
  if (!plan) {
    return { completed: 0, expected: 0, rate: 0 }
  }

  const windowMs = PERIOD_DAYS[period] * 86_400_000
  const windowStart = new Date(Date.now() - windowMs).getTime()
  const completed = database.checkIns.filter((checkIn) => {
    const matchesPlan = checkIn.planId === plan.id
    const inWindow = new Date(checkIn.date).getTime() >= windowStart
    return matchesPlan && inWindow
  }).length

  const cadenceDays = frequencyDaysPerCheckIn(plan.checkInFrequency ?? 'weekly')
  const expected = Math.max(1, Math.round(PERIOD_DAYS[period] / cadenceDays))
  const rate = Math.min(1, completed / expected)

  return { completed, expected, rate }
}
