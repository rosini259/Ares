import { getDatabase } from './fixtures'
import type { Client, ClientPackage, Coach } from './types'

export function getCoachSubscription(coachId: string): Coach['subscriptionTier'] {
  const coach = getDatabase().coaches.find((c) => c.id === coachId)
  if (!coach) {
    throw new Error(`Coach ${coachId} not found`)
  }
  return coach.subscriptionTier
}

export function getClientPackage(clientId: string): ClientPackage | null {
  return getDatabase().clientPackages.find((pkg) => pkg.clientId === clientId) ?? null
}

export function renewClientPackage(
  clientId: string,
  newExpiryDate: string,
): { client: Client; package: ClientPackage } {
  const database = getDatabase()
  const client = database.clients.find((c) => c.id === clientId)
  const pkg = database.clientPackages.find((p) => p.clientId === clientId)
  if (!client) {
    throw new Error(`Client ${clientId} not found`)
  }
  if (!pkg) {
    throw new Error(`Package for client ${clientId} not found`)
  }

  pkg.expiryDate = newExpiryDate
  pkg.isActive = true
  client.isActive = true

  return { client, package: pkg }
}

export function checkAndArchiveExpiredPackages(coachId: string): Client[] {
  const database = getDatabase()
  const now = Date.now()
  const archived: Client[] = []

  for (const pkg of database.clientPackages) {
    const client = database.clients.find((c) => c.id === pkg.clientId)
    if (!client || client.coachId !== coachId) continue
    if (!pkg.isActive || new Date(pkg.expiryDate).getTime() > now) continue

    pkg.isActive = false
    client.isActive = false
    archived.push(client)
  }

  return archived
}
