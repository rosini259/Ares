import { getDatabase } from './fixtures'
import type { Client, ClientPackage, Coach, Result } from './types'

export function getCoachSubscription(
  coachId: string,
): Result<Coach['subscriptionTier'], 'coach_not_found'> {
  const coach = getDatabase().coaches.find((c) => c.id === coachId)
  if (!coach) {
    return { success: false, reason: 'coach_not_found' }
  }
  return { success: true, data: coach.subscriptionTier }
}

export function getClientPackage(clientId: string): ClientPackage | null {
  return getDatabase().clientPackages.find((pkg) => pkg.clientId === clientId) ?? null
}

export function renewClientPackage(
  clientId: string,
  newExpiryDate: string,
): Result<{ client: Client; package: ClientPackage }, 'client_not_found' | 'package_not_found'> {
  const database = getDatabase()
  const client = database.clients.find((c) => c.id === clientId)
  const pkg = database.clientPackages.find((p) => p.clientId === clientId)
  if (!client) {
    return { success: false, reason: 'client_not_found' }
  }
  if (!pkg) {
    return { success: false, reason: 'package_not_found' }
  }

  pkg.expiryDate = newExpiryDate
  pkg.isActive = true
  client.isActive = true

  return { success: true, data: { client, package: pkg } }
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
