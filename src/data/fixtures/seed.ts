import type {
  ActivityLogEntry,
  BodyMeasurement,
  CheckIn,
  Client,
  ClientPackage,
  Coach,
  Plan,
  PlanType,
  ProgressPhoto,
  SubscriptionOffer,
  Toast,
} from '../types'
import { activityLogs } from './activityLogs'
import { checkIns } from './checkIns'
import { clients } from './clients'
import { coach } from './coach'
import { subscriptionOffers } from './offers'
import { clientPackages } from './packages'
import { plans } from './plans'
import { bodyMeasurements, progressPhotos } from './progress'
import { toasts } from './toasts'

export interface Database {
  coaches: Coach[]
  clients: Client[]
  plans: Plan[]
  checkIns: CheckIn[]
  progressPhotos: ProgressPhoto[]
  bodyMeasurements: BodyMeasurement[]
  clientPackages: ClientPackage[]
  subscriptionOffers: SubscriptionOffer[]
  activityLogs: ActivityLogEntry[]
  toasts: Toast[]
  customTags: { coachId: string; tag: string }[]
}

export function createId(): string {
  return crypto.randomUUID()
}

export function seedDatabase(): Database {
  return structuredClone({
    coaches: [coach],
    clients: [...clients],
    plans: [...plans],
    checkIns: [...checkIns],
    progressPhotos: [...progressPhotos],
    bodyMeasurements: [...bodyMeasurements],
    clientPackages: [...clientPackages],
    subscriptionOffers: [...subscriptionOffers],
    activityLogs: [...activityLogs],
    toasts: [...toasts],
    customTags: [],
  })
}

export type { PlanType }
