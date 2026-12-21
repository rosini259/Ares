import { clone } from './clone'
import { getDatabase } from './fixtures'
import type { ActivityLogEntry, Client, Plan } from './types'

export interface SearchResults {
  clients: Client[]
  plans: Plan[]
  notes: ActivityLogEntry[]
}

export function searchAll(coachId: string, query: string): SearchResults {
  const database = getDatabase()
  const normalized = query.trim().toLowerCase()
  if (!normalized) {
    return { clients: [], plans: [], notes: [] }
  }

  const clients = database.clients.filter((client) => {
    if (client.coachId !== coachId) return false
    return [client.name, client.phone, client.email, ...client.tags]
      .join(' ')
      .toLowerCase()
      .includes(normalized)
  })

  const plans = database.plans.filter((plan) => {
    if (plan.coachId !== coachId) return false
    return plan.title.toLowerCase().includes(normalized)
  })

  const notes = database.activityLogs.filter((log) => {
    const client = database.clients.find((c) => c.id === log.clientId)
    if (!client || client.coachId !== coachId) return false
    return log.description.toLowerCase().includes(normalized)
  })

  return { clients: clone(clients), plans: clone(plans), notes: clone(notes) }
}
