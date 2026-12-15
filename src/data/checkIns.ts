import { createId, getDatabase } from './fixtures'
import type { CheckIn, Result } from './types'

export function getCheckIns(clientId: string, planId?: string): CheckIn[] {
  return getDatabase()
    .checkIns.filter(
      (checkIn) => checkIn.clientId === clientId && (!planId || checkIn.planId === planId),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getAllCheckIns(coachId: string): CheckIn[] {
  const database = getDatabase()
  const coachClientIds = new Set(
    database.clients.filter((client) => client.coachId === coachId).map((client) => client.id),
  )
  return database.checkIns
    .filter((checkIn) => coachClientIds.has(checkIn.clientId))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function logCheckIn(
  clientId: string,
  planId: string,
  data: Omit<CheckIn, 'id' | 'clientId' | 'planId'>,
): CheckIn {
  const checkIn: CheckIn = {
    ...data,
    id: createId(),
    clientId,
    planId,
  }
  getDatabase().checkIns.push(checkIn)
  return checkIn
}

export function markCheckInReviewed(checkInId: string): Result<CheckIn, 'checkin_not_found'> {
  const checkIn = getDatabase().checkIns.find((existing) => existing.id === checkInId)
  if (!checkIn) {
    return { success: false, reason: 'checkin_not_found' }
  }
  checkIn.reviewed = true
  checkIn.reviewedAt = new Date().toISOString()
  return { success: true, data: checkIn }
}

export function markClientCheckInsReviewed(clientId: string): number {
  const now = new Date().toISOString()
  let marked = 0
  for (const checkIn of getDatabase().checkIns) {
    if (checkIn.clientId === clientId && !checkIn.reviewed) {
      checkIn.reviewed = true
      checkIn.reviewedAt = now
      marked += 1
    }
  }
  return marked
}

export function updateCheckInItemCoachNote(
  checkInId: string,
  logType: 'workout' | 'nutrition' | 'cardio',
  entryIndex: number,
  coachNote: string,
): Result<CheckIn, 'checkin_not_found'> {
  const checkIn = getDatabase().checkIns.find((existing) => existing.id === checkInId)
  if (!checkIn) {
    return { success: false, reason: 'checkin_not_found' }
  }
  const note = coachNote.trim() === '' ? undefined : coachNote.trim()
  if (logType === 'workout') {
    const entry = checkIn.workoutLog?.exercises[entryIndex]
    if (entry) {
      entry.coachNote = note
    }
  } else if (logType === 'nutrition') {
    const entry = checkIn.nutritionLog?.meals[entryIndex]
    if (entry) {
      entry.coachNote = note
    }
  } else {
    const entry = checkIn.cardioLog?.exercises[entryIndex]
    if (entry) {
      entry.coachNote = note
    }
  }
  return { success: true, data: checkIn }
}
