import { recordActivity } from './activityLog'
import { clone } from './clone'
import { getDuePeriodKeys, periodKeyForDate } from './compliancePeriods'
import { createId, getDatabase } from './fixtures'
import type { BodyMeasurement, CheckIn, Plan, PlanType, ProgressPhoto } from './types'

export function getProgressPhotos(clientId: string): ProgressPhoto[] {
  const photos = getDatabase()
    .progressPhotos.filter((photo) => photo.clientId === clientId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  return clone(photos)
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
  recordActivity(clientId, 'Progress photo added')
  return clone(photo)
}

export function getBodyMeasurements(clientId: string): BodyMeasurement[] {
  const measurements = getDatabase()
    .bodyMeasurements.filter((measurement) => measurement.clientId === clientId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  return clone(measurements)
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
  recordActivity(clientId, 'Body measurement added')
  return clone(measurement)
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
  recordActivity(measurement.clientId, 'Body measurement updated')
  return { success: true, data: clone(measurement) }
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
  recordActivity(photo.clientId, 'Progress photo updated')
  return { success: true, data: clone(photo) }
}

export function deleteProgressPhoto(
  id: string,
): { success: true } | { success: false; reason: 'photo_not_found' } {
  const database = getDatabase()
  const index = database.progressPhotos.findIndex((item) => item.id === id)
  if (index === -1) {
    return { success: false, reason: 'photo_not_found' }
  }
  const [photo] = database.progressPhotos.splice(index, 1)
  if (photo) {
    recordActivity(photo.clientId, 'Progress photo deleted')
  }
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
  const [measurement] = database.bodyMeasurements.splice(index, 1)
  if (measurement) {
    recordActivity(measurement.clientId, 'Body measurement deleted')
  }
  return { success: true }
}

const PERIOD_DAYS = { week: 7, month: 30, '90day': 90 } as const

export type CompliancePeriod = keyof typeof PERIOD_DAYS

export interface ComplianceMetric {
  completed: number
  expected: number
  rate: number
}

export interface ComplianceResult {
  adherence: ComplianceMetric
  cadence: ComplianceMetric
}

function collectLogItems(checkIn: CheckIn, planType: PlanType) {
  if (planType === 'workout') return checkIn.workoutLog?.exercises ?? []
  if (planType === 'nutrition') return checkIn.nutritionLog?.meals ?? []
  return checkIn.cardioLog?.exercises ?? []
}

function createMetric(completed: number, expected: number): ComplianceMetric {
  return { completed, expected, rate: expected > 0 ? completed / expected : 0 }
}

function getWindowStart(period: CompliancePeriod, now: Date): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  start.setDate(start.getDate() - (PERIOD_DAYS[period] - 1))
  return start
}

function getCheckInsInWindow(plan: Plan, windowStart: Date, now: Date): CheckIn[] {
  const startMs = windowStart.getTime()
  const endMs = now.getTime()
  return getDatabase().checkIns.filter((checkIn) => {
    if (checkIn.planId !== plan.id) {
      return false
    }
    const time = new Date(checkIn.date).getTime()
    return time >= startMs && time <= endMs
  })
}

function getAdherenceMetric(checkIns: CheckIn[], planType: PlanType): ComplianceMetric {
  let totalItems = 0
  let asPlannedItems = 0
  for (const checkIn of checkIns) {
    const items = collectLogItems(checkIn, planType)
    totalItems += items.length
    asPlannedItems += items.filter((item) => item.status === 'as_planned').length
  }
  return createMetric(asPlannedItems, totalItems)
}

function getCadenceMetric(
  plan: Plan,
  checkIns: CheckIn[],
  windowStart: Date,
  now: Date,
): ComplianceMetric {
  const frequency = plan.checkInFrequency
  if (!frequency) {
    return createMetric(0, 0)
  }
  const planStart = new Date(plan.createdAt)
  const dueStart = planStart.getTime() > windowStart.getTime() ? planStart : windowStart
  const dueKeys = new Set(getDuePeriodKeys(dueStart, now, frequency))
  const metKeys = new Set<string>()
  for (const checkIn of checkIns) {
    const key = periodKeyForDate(new Date(checkIn.date), frequency)
    if (dueKeys.has(key)) {
      metKeys.add(key)
    }
  }
  return createMetric(metKeys.size, dueKeys.size)
}

export function getComplianceRate(
  clientId: string,
  planType: PlanType,
  period: CompliancePeriod,
): ComplianceResult {
  const plan = getDatabase().plans.find(
    (candidate) =>
      candidate.clientId === clientId && candidate.type === planType && candidate.isActive,
  )
  if (!plan) {
    return { adherence: createMetric(0, 0), cadence: createMetric(0, 0) }
  }

  const now = new Date()
  const windowStart = getWindowStart(period, now)
  const checkIns = getCheckInsInWindow(plan, windowStart, now)
  return {
    adherence: getAdherenceMetric(checkIns, planType),
    cadence: getCadenceMetric(plan, checkIns, windowStart, now),
  }
}
