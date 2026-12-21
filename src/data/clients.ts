import { recordActivity } from './activityLog'
import { clone } from './clone'
import { getCurrentCoach } from './coach'
import { createId, getDatabase } from './fixtures'
import type { Client, Result } from './types'

const PRESET_TAGS = ['Weight Loss', 'Strength', 'Nutrition-only', 'VIP', 'New Client']

export function getPresetTags(): string[] {
  return [...PRESET_TAGS]
}

export function getCustomTags(coachId: string): string[] {
  return getDatabase()
    .customTags.filter((entry) => entry.coachId === coachId)
    .map((entry) => entry.tag)
}

function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>()
  const normalized: string[] = []
  for (const tag of tags) {
    const trimmed = tag.trim()
    if (trimmed === '') continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    normalized.push(trimmed)
  }
  return normalized
}

function registerCustomTags(coachId: string, tags: string[]): string[] {
  const { customTags } = getDatabase()
  const known = new Set([...PRESET_TAGS, ...getCustomTags(coachId)].map((tag) => tag.toLowerCase()))
  const registered: string[] = []
  for (const tag of normalizeTags(tags)) {
    const key = tag.toLowerCase()
    if (known.has(key)) continue
    known.add(key)
    customTags.push({ coachId, tag })
    registered.push(tag)
  }
  return registered
}

export function getAllTags(coachId: string): string[] {
  const { clients } = getDatabase()
  const merged = [...PRESET_TAGS, ...getCustomTags(coachId)]
  for (const client of clients) {
    if (client.coachId === coachId) {
      merged.push(...client.tags)
    }
  }
  const seen = new Set<string>()
  const result: string[] = []
  for (const tag of merged) {
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(tag)
  }
  return result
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
  const coachId = getCurrentCoach().id
  const normalizedQuery = query?.trim() ?? ''
  const filtered = normalizedQuery
    ? clients.filter((client) => clientMatchesQuery(client, coachId, normalizedQuery))
    : clients
  const start = (page - 1) * pageSize
  return {
    clients: clone(filtered.slice(start, start + pageSize)),
    total: filtered.length,
  }
}

function findClient(id: string): Client | undefined {
  const coachId = getCurrentCoach().id
  return getDatabase().clients.find((client) => client.id === id && client.coachId === coachId)
}

export function getClientById(id: string): Client | null {
  const client = findClient(id)
  return client ? clone(client) : null
}

export function createClient(
  data: Omit<Client, 'id' | 'coachId' | 'isActive' | 'createdAt'>,
): Client {
  const database = getDatabase()
  const coachId = getCurrentCoach().id
  const tags = normalizeTags(data.tags)
  registerCustomTags(coachId, tags)
  const client: Client = {
    ...data,
    tags,
    id: createId(),
    coachId,
    isActive: true,
    createdAt: new Date().toISOString(),
  }
  database.clients.push(client)
  recordActivity(client.id, 'Client created')
  return clone(client)
}

export function archiveClient(id: string): void {
  const client = findClient(id)
  if (!client || !client.isActive) {
    return
  }
  client.isActive = false
  recordActivity(id, 'Client archived')
}

export function reactivateClient(id: string): void {
  const client = findClient(id)
  if (!client || client.isActive) {
    return
  }
  client.isActive = true
  recordActivity(id, 'Client reactivated')
}

export function updateClientTags(
  clientId: string,
  tags: string[],
): Result<Client, 'client_not_found'> {
  const client = findClient(clientId)
  if (!client) {
    return { success: false, reason: 'client_not_found' }
  }
  const normalized = normalizeTags(tags)
  registerCustomTags(client.coachId, normalized)
  const changed =
    normalized.length !== client.tags.length ||
    normalized.some((tag, index) => tag !== client.tags[index])
  client.tags = normalized
  if (changed) {
    const description =
      normalized.length > 0
        ? `Client tags updated: ${normalized.join(', ')}`
        : 'Client tags cleared'
    recordActivity(client.id, description)
  }
  return { success: true, data: clone(client) }
}

export function updateClientNotes(
  clientId: string,
  notes: string,
): Result<Client, 'client_not_found'> {
  const client = findClient(clientId)
  if (!client) {
    return { success: false, reason: 'client_not_found' }
  }
  const trimmed = notes.trim()
  const nextNotes = trimmed === '' ? undefined : trimmed
  if (client.coachNotes !== nextNotes) {
    client.coachNotes = nextNotes
    recordActivity(client.id, nextNotes ? 'Coach notes updated' : 'Coach notes cleared')
  }
  return { success: true, data: clone(client) }
}
