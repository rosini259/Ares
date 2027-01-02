import { recordActivity } from './activityLog'
import { clone } from './clone'
import { getCurrentCoach } from './coach'
import { createId, getDatabase } from './fixtures'
import { formatDateOnly } from '@/lib/utils'
import type { ActionResult, Client, ClientPackage, Coach, Result, SubscriptionOffer } from './types'

export function getCoachSubscription(
  coachId: string,
): Result<Coach['subscriptionTier'], 'coach_not_found'> {
  const coach = getCurrentCoach()
  if (coach.id !== coachId) {
    return { success: false, reason: 'coach_not_found' }
  }
  return { success: true, data: coach.subscriptionTier }
}

export function getClientPackage(clientId: string): ClientPackage | null {
  const pkg = getDatabase().clientPackages.find((item) => item.clientId === clientId)
  return pkg ? clone(pkg) : null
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
  recordActivity(clientId, `Package renewed until ${formatDateOnly(newExpiryDate)}`)

  return { success: true, data: { client: clone(client), package: clone(pkg) } }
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
    recordActivity(client.id, 'Client archived')
    archived.push(client)
  }

  return clone(archived)
}

export function getSubscriptionOffers(coachId: string): SubscriptionOffer[] {
  const offers = getDatabase()
    .subscriptionOffers.filter((offer) => offer.coachId === coachId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return clone(offers)
}

export function createSubscriptionOffer(
  coachId: string,
  data: Omit<SubscriptionOffer, 'id' | 'coachId' | 'createdAt'>,
): SubscriptionOffer {
  const offer: SubscriptionOffer = {
    ...data,
    id: createId(),
    coachId,
    createdAt: new Date().toISOString(),
  }
  getDatabase().subscriptionOffers.push(offer)
  return clone(offer)
}

export function deleteSubscriptionOffer(offerId: string): ActionResult<'offer_not_found'> {
  const database = getDatabase()
  const index = database.subscriptionOffers.findIndex((offer) => offer.id === offerId)
  if (index === -1) {
    return { success: false, reason: 'offer_not_found' }
  }
  database.subscriptionOffers.splice(index, 1)
  return { success: true }
}

export function updateSubscriptionOffer(
  offerId: string,
  data: Partial<Omit<SubscriptionOffer, 'id' | 'coachId' | 'createdAt'>>,
): Result<SubscriptionOffer, 'offer_not_found'> {
  const offer = getDatabase().subscriptionOffers.find((o) => o.id === offerId)
  if (!offer) {
    return { success: false, reason: 'offer_not_found' }
  }
  if (data.title !== undefined) offer.title = data.title
  if (data.durationDays !== undefined) offer.durationDays = data.durationDays
  if (data.price !== undefined) offer.price = data.price
  if (data.description !== undefined) offer.description = data.description
  return { success: true, data: clone(offer) }
}

export function assignSubscriptionOfferToClient(
  offerId: string,
  clientId: string,
): Result<
  { client: Client; package: ClientPackage },
  'offer_not_found' | 'client_not_found' | 'package_not_found'
> {
  const database = getDatabase()
  const offer = database.subscriptionOffers.find((o) => o.id === offerId)
  if (!offer) {
    return { success: false, reason: 'offer_not_found' }
  }
  const client = database.clients.find((c) => c.id === clientId)
  if (!client) {
    return { success: false, reason: 'client_not_found' }
  }
  const pkg = database.clientPackages.find((p) => p.clientId === clientId)
  if (!pkg) {
    return { success: false, reason: 'package_not_found' }
  }
  const newExpiryDate = new Date(Date.now() + offer.durationDays * 86_400_000).toISOString()
  pkg.expiryDate = newExpiryDate
  pkg.isActive = true
  client.isActive = true
  pkg.startDate = new Date().toISOString()
  pkg.subscriptionOfferId = offer.id
  pkg.subscriptionOfferTitle = offer.title
  recordActivity(clientId, `Offer "${offer.title}" assigned`)
  return { success: true, data: { client: clone(client), package: clone(pkg) } }
}
