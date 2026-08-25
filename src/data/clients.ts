import { createId, getDatabase } from './fixtures'
import type { Client, Result } from './types'

const PRESET_TAGS = ['Weight Loss', 'Strength', 'Nutrition-only', 'VIP', 'New Client']

export function getPresetTags(): string[] {
  return [...PRESET_TAGS]
}

export function getAllTags(coachId: string): string[] {
  const { clients } = getDatabase()
  const customTags = new Set<string>()
  for (const client of clients) {
    if (client.coachId === coachId) {
      for (const tag of client.tags) {
        customTags.add(tag)
      }
    }
  }
  return [...new Set([...PRESET_TAGS, ...customTags])]
}

function clientMatchesQuery(client: Client, coachId: string, query: string): boolean {
  const { plans, activityLogs } = getDatabase()
  const haystack = [
    client.name,
    client.phone,
    client.email,
    client.intakeNotes ?? '',
    ...client.tags,
    ...plans
      .filter((plan) => plan.clientId === client.id && plan.coachId === coachId)
      .map((plan) => plan.title),
    ...activityLogs.filter((log) => log.clientId === client.id).map((log) => log.description),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(query.toLowerCase())
}

export function getClients(
  query?: string,
  page = 1,
  pageSize = 10,
): { clients: Client[]; total: number } {
  const { clients } = getDatabase()
  const coachId = getDatabase().coaches[0].id
  const normalizedQuery = query?.trim() ?? ''
  const filtered = normalizedQuery
    ? clients.filter((client) => clientMatchesQuery(client, coachId, normalizedQuery))
    : clients
  const start = (page - 1) * pageSize
  return {
    clients: filtered.slice(start, start + pageSize),
    total: filtered.length,
  }
}

export function getClientById(id: string): Client | null {
  const database = getDatabase()
  const coachId = database.coaches[0].id
  return database.clients.find((client) => client.id === id && client.coachId === coachId) ?? null
}

export function createClient(
  data: Omit<Client, 'id' | 'coachId' | 'isActive' | 'createdAt'>,
): Client {
  const database = getDatabase()
  const coachId = database.coaches[0].id
  const client: Client = {
    ...data,
    id: createId(),
    coachId,
    isActive: true,
    createdAt: new Date().toISOString(),
  }
  database.clients.push(client)
  return client
}

export function archiveClient(id: string): void {
  const client = getClientById(id)
  if (client) {
    client.isActive = false
  }
}

export function reactivateClient(id: string): void {
  const client = getClientById(id)
  if (client) {
    client.isActive = true
  }
}

export function updateClientTags(
  clientId: string,
  tags: string[],
): Result<Client, 'client_not_found'> {
  const client = getClientById(clientId)
  if (!client) {
    return { success: false, reason: 'client_not_found' }
  }
  client.tags = [...tags]
  return { success: true, data: client }
}

export function updateClientNotes(
  clientId: string,
  notes: string,
): Result<Client, 'client_not_found'> {
  const client = getClientById(clientId)
  if (!client) {
    return { success: false, reason: 'client_not_found' }
  }
  const trimmed = notes.trim()
  client.coachNotes = trimmed === '' ? undefined : trimmed
  return { success: true, data: client }
}
