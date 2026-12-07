import type { ActivityLogEntry } from '../types'
import { daysAgo } from './dates'
import { ids } from './ids'

export const activityLogs: ActivityLogEntry[] = [
  {
    id: ids['log-1'],
    clientId: ids['client-1'],
    description: 'Client created',
    timestamp: daysAgo(300),
  },
  {
    id: ids['log-2'],
    clientId: ids['client-1'],
    description: 'Full Body Foundation assigned',
    timestamp: daysAgo(300),
  },
  {
    id: ids['log-3'],
    clientId: ids['client-1'],
    description: 'Check-in logged',
    timestamp: daysAgo(7),
  },
  {
    id: ids['log-4'],
    clientId: ids['client-2'],
    description: 'Client created',
    timestamp: daysAgo(280),
  },
  {
    id: ids['log-5'],
    clientId: ids['client-2'],
    description: 'Workout plan updated',
    timestamp: daysAgo(80),
  },
  {
    id: ids['log-6'],
    clientId: ids['client-4'],
    description: 'Check-in logged',
    timestamp: daysAgo(3),
  },
  {
    id: ids['log-7'],
    clientId: ids['client-4'],
    description: 'Progress photo added',
    timestamp: daysAgo(20),
  },
  {
    id: ids['log-8'],
    clientId: ids['client-6'],
    description: 'Client created',
    timestamp: daysAgo(90),
  },
]
