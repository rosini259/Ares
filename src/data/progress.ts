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
  noteVisibleToClient?: boolean,
): ProgressPhoto {
  const photo: ProgressPhoto = {
    id: createId(),
    clientId,
    imageUrl,
    date,
    notes,
    noteVisibleToClient,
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

export function updateBodyMeasurement(
  id: string,
  data: Omit<BodyMeasurement, 'id' | 'clientId'>,
): { success: true; data: BodyMeasurement } | { success: false; reason: 'measurement_not_found' } {
  const database = getDatabase()
  const measurement = database.bodyMeasurements.find((item) => item.id === id)
  if (!measurement) {
    return { success: false, reason: 'measurement_not_found' }
  }
  Object.assign(measurement, data)
  return { success: true, data: measurement }
}

export function updateProgressPhoto(
  id: string,
  data: Pick<ProgressPhoto, 'imageUrl' | 'date'> & {
    notes?: string
    noteVisibleToClient?: boolean
  },
): { success: true; data: ProgressPhoto } | { success: false; reason: 'photo_not_found' } {
  const database = getDatabase()
  const photo = database.progressPhotos.find((item) => item.id === id)
  if (!photo) {
    return { success: false, reason: 'photo_not_found' }
  }
  photo.imageUrl = data.imageUrl
  photo.date = data.date
  photo.notes = data.notes
  photo.noteVisibleToClient = data.noteVisibleToClient
  return { success: true, data: photo }
}

export function deleteProgressPhoto(
  id: string,
): { success: true } | { success: false; reason: 'photo_not_found' } {
  const database = getDatabase()
  const index = database.progressPhotos.findIndex((item) => item.id === id)
  if (index === -1) {
    return { success: false, reason: 'photo_not_found' }
  }
  database.progressPhotos.splice(index, 1)
  return { success: true }
}

export function deleteBodyMeasurement(
  id: string,
): { success: true } | { success: false; reason: 'measurement_not_found' } {
  const database = getDatabase()
  const index = database.bodyMeasurements.findIndex((item) => item.id === id)
  if (index === -1) {
    return { success: false, reason: 'measurement_not_found' }
  }
  database.bodyMeasurements.splice(index, 1)
  return { success: true }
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
