import { clone } from './clone'
import { createId, getDatabase } from './fixtures'
import type { ActivityLogEntry } from './types'

export function recordActivity(clientId: string, description: string): void {
  getDatabase().activityLogs.push({
    id: createId(),
    clientId,
    description,
    timestamp: new Date().toISOString(),
  })
}

export function getActivityLog(clientId: string): ActivityLogEntry[] {
  const entries = getDatabase()
    .activityLogs.filter((log) => log.clientId === clientId)
    .reverse()
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  return clone(entries)
}
