import { createId, getDatabase } from './fixtures'
import type { BodyMeasurement, CheckIn, PlanType, ProgressPhoto } from './types'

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
    id: createId(),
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
    id: createId(),
    clientId,
  }
  getDatabase().bodyMeasurements.push(measurement)
  return measurement
}

const PERIOD_DAYS = { week: 7, month: 30, '90day': 90 } as const

export type CompliancePeriod = keyof typeof PERIOD_DAYS

function collectLogItems(checkIn: CheckIn, planType: PlanType) {
  if (planType === 'workout') return checkIn.workoutLog?.exercises ?? []
  if (planType === 'nutrition') return checkIn.nutritionLog?.meals ?? []
  return checkIn.cardioLog?.exercises ?? []
}

export function getComplianceRate(
  clientId: string,
  planType: PlanType,
  period: CompliancePeriod,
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

  let totalItems = 0
  let asPlannedItems = 0
  for (const checkIn of database.checkIns) {
    if (checkIn.planId !== plan.id) {
      continue
    }
    if (new Date(checkIn.date).getTime() < windowStart) {
      continue
    }
    const items = collectLogItems(checkIn, planType)
    totalItems += items.length
    asPlannedItems += items.filter((item) => item.status === 'as_planned').length
  }

  const rate = totalItems > 0 ? asPlannedItems / totalItems : 0
  return { completed: asPlannedItems, expected: totalItems, rate }
}
