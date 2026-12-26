import type { CheckIn, Client, Plan } from '@/data/types'
import { getChangedCount } from './checkInDiff/builders'
import { getLoggedChangedCount } from './checkInGroups'

export interface ClientSummary {
  client: Client
  checkIns: CheckIn[]
  latestDate: string
  changedCount: number
  hasUnreviewed: boolean
}

export function buildClientSummaries(
  checkIns: CheckIn[],
  plansById: Map<string, Plan>,
  clientsById: Map<string, Client>,
): ClientSummary[] {
  const checkInsByClient = new Map<string, CheckIn[]>()
  for (const checkIn of checkIns) {
    const list = checkInsByClient.get(checkIn.clientId) ?? []
    list.push(checkIn)
    checkInsByClient.set(checkIn.clientId, list)
  }

  const summaries: ClientSummary[] = []
  for (const [clientId, clientCheckIns] of checkInsByClient) {
    const client = clientsById.get(clientId)
    if (!client) {
      continue
    }
    const ordered = [...clientCheckIns].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )
    summaries.push({
      client,
      checkIns: ordered,
      latestDate: ordered[0]?.date ?? client.createdAt,
      changedCount: clientCheckIns.reduce((sum, checkIn) => {
        const plan = plansById.get(checkIn.planId)
        return sum + (plan ? getChangedCount(plan, checkIn) : getLoggedChangedCount(checkIn))
      }, 0),
      hasUnreviewed: clientCheckIns.some((checkIn) => !checkIn.reviewed),
    })
  }

  return summaries.sort(
    (a, b) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime(),
  )
}
