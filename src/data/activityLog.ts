import { getDatabase } from './fixtures'
import type { ActivityLogEntry } from './types'

export function getActivityLog(clientId: string): ActivityLogEntry[] {
  return getDatabase()
    .activityLogs.filter((log) => log.clientId === clientId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}
