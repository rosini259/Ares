import { recordActivity } from './activityLog'
import { clone } from './clone'
import { createId, getDatabase } from './fixtures'
import { PLAN_TYPE_LABELS } from '@/lib/planPresets'
import type { CheckIn, Plan, Result } from './types'

interface LogEntryLike {
  name?: string
  planExerciseId?: string
  planMealId?: string
}

function getEntryItemName(
  plan: Plan | undefined,
  logType: 'workout' | 'nutrition' | 'cardio',
  entry: LogEntryLike,
): string | undefined {
  if (entry.name) {
    return entry.name
  }
  if (!plan) {
    return
  }
  if (logType === 'nutrition') {
    if (!('meals' in plan.content)) {
      return
    }
    return plan.content.meals.find((meal) => meal.id === entry.planMealId)?.name
  }
  if (!('exercises' in plan.content)) {
    return
  }
  return plan.content.exercises.find((exercise) => exercise.id === entry.planExerciseId)?.name
}

export function getCheckIns(clientId: string, planId?: string): CheckIn[] {
  const checkIns = getDatabase()
    .checkIns.filter(
      (checkIn) => checkIn.clientId === clientId && (!planId || checkIn.planId === planId),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  return clone(checkIns)
}

export function getAllCheckIns(coachId: string): CheckIn[] {
  const database = getDatabase()
  const coachClientIds = new Set(
    database.clients.filter((client) => client.coachId === coachId).map((client) => client.id),
  )
  const checkIns = database.checkIns
    .filter((checkIn) => coachClientIds.has(checkIn.clientId))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  return clone(checkIns)
}

export function logCheckIn(
  clientId: string,
  planId: string,
  data: Omit<CheckIn, 'id' | 'clientId' | 'planId'>,
): CheckIn {
  const checkIn: CheckIn = {
    ...clone(data),
    id: createId(),
    clientId,
    planId,
  }
  getDatabase().checkIns.push(checkIn)
  return clone(checkIn)
}

export function markCheckInReviewed(checkInId: string): Result<CheckIn, 'checkin_not_found'> {
  const checkIn = getDatabase().checkIns.find((existing) => existing.id === checkInId)
  if (!checkIn) {
    return { success: false, reason: 'checkin_not_found' }
  }
  checkIn.reviewed = true
  checkIn.reviewedAt = new Date().toISOString()
  recordActivity(checkIn.clientId, 'Check-in reviewed')
  return { success: true, data: clone(checkIn) }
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
  if (marked > 0) {
    recordActivity(clientId, marked === 1 ? '1 check-in reviewed' : `${marked} check-ins reviewed`)
  }
  return marked
}

export function updateCheckInItemCoachNote(
  checkInId: string,
  logType: 'workout' | 'nutrition' | 'cardio',
  entryIndex: number,
  coachNote: string,
): Result<CheckIn, 'checkin_not_found'> {
  const database = getDatabase()
  const checkIn = database.checkIns.find((existing) => existing.id === checkInId)
  if (!checkIn) {
    return { success: false, reason: 'checkin_not_found' }
  }
  const entry =
    logType === 'workout'
      ? checkIn.workoutLog?.exercises[entryIndex]
      : logType === 'nutrition'
        ? checkIn.nutritionLog?.meals[entryIndex]
        : checkIn.cardioLog?.exercises[entryIndex]
  if (!entry) {
    return { success: true, data: clone(checkIn) }
  }
  const note = coachNote.trim() === '' ? undefined : coachNote.trim()
  const previous = entry.coachNote
  if (previous === note) {
    return { success: true, data: clone(checkIn) }
  }
  entry.coachNote = note
  const plan = database.plans.find((candidate) => candidate.id === checkIn.planId)
  const itemName = getEntryItemName(plan, logType, entry)
  const action = note === undefined ? 'cleared' : previous === undefined ? 'added' : 'updated'
  const subject = itemName ? `"${itemName}"` : 'a check-in item'
  const context = plan ? `in ${PLAN_TYPE_LABELS[plan.type]} plan "${plan.title}"` : 'on a check-in'
  recordActivity(checkIn.clientId, `Coach note ${action} for ${subject} ${context}`)
  return { success: true, data: clone(checkIn) }
}
