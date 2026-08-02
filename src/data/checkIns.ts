import { createId, getDatabase } from './fixtures'
import type { CheckIn } from './types'

export function getCheckIns(clientId: string, planId?: string): CheckIn[] {
  return getDatabase()
    .checkIns.filter(
      (checkIn) => checkIn.clientId === clientId && (!planId || checkIn.planId === planId),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function logCheckIn(
  clientId: string,
  planId: string,
  data: Omit<CheckIn, 'id' | 'clientId' | 'planId'>,
): CheckIn {
  const checkIn: CheckIn = {
    ...data,
    id: createId('checkin'),
    clientId,
    planId,
  }
  getDatabase().checkIns.push(checkIn)
  return checkIn
}
