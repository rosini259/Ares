import type { ReactElement } from 'react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { SegmentedControl } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import type { CheckIn, Client, Plan } from '@/data/types'
import { formatDate } from '@/lib/utils'
import { useAllCheckIns } from '@/features/check-ins/hooks/useAllCheckIns'
import { useClients } from '@/features/clients/hooks/useClients'
import { usePlansForCoach } from '@/features/plans/hooks/usePlansForCoach'
import { getChangedCount } from '../checkInDiff/builders'
import { ClientCheckInModal } from './ClientCheckInModal'

const ALL_CLIENTS_PAGE_SIZE = Number.MAX_SAFE_INTEGER

type StatusFilter = 'all' | 'submitted' | 'reviewed'

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'reviewed', label: 'Reviewed' },
]

interface ClientSummary {
  client: Client
  checkIns: CheckIn[]
  latestDate: string
  changedCount: number
  hasUnreviewed: boolean
}

function buildClientSummaries(
  checkIns: CheckIn[],
  plansById: Map<string, Plan>,
  clientsById: Map<string, Client>,
): ClientSummary[] {
  const checkInsByClient = new Map<string, CheckIn[]>()
  for (const checkIn of checkIns) {
    const plan = plansById.get(checkIn.planId)
    if (!plan) {
      continue
    }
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
      changedCount: clientCheckIns.reduce(
        (sum, checkIn) => sum + getChangedCount(plansById.get(checkIn.planId)!, checkIn),
        0,
      ),
      hasUnreviewed: clientCheckIns.some((checkIn) => !checkIn.reviewed),
    })
  }

  return summaries.sort(
    (a, b) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime(),
  )
}

interface CheckInInboxProps {
  coachId: string
}

export function CheckInInbox({ coachId }: CheckInInboxProps): ReactElement {
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [selected, setSelected] = useState<ClientSummary | null>(null)
  const { data: checkIns, isPending: checkInsPending } = useAllCheckIns(coachId)
  const { data: plans, isPending: plansPending } = usePlansForCoach(coachId)
  const { data: clientsData, isPending: clientsPending } = useClients({
    query: '',
    status: 'all',
    page: 1,
    pageSize: ALL_CLIENTS_PAGE_SIZE,
  })

  if (checkInsPending || plansPending || clientsPending) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-9" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    )
  }

  const plansById = new Map((plans ?? []).map((plan) => [plan.id, plan]))
  const clientsById = new Map((clientsData?.clients ?? []).map((client) => [client.id, client]))
  const summaries = buildClientSummaries(checkIns ?? [], plansById, clientsById)
  const visible = summaries.filter((summary) => {
    if (filter === 'submitted') return summary.hasUnreviewed
    if (filter === 'reviewed') return !summary.hasUnreviewed
    return true
  })

  return (
    <div className="grid gap-6">
      <SegmentedControl
        value={filter}
        onChange={setFilter}
        options={FILTER_OPTIONS}
        label="Filter check-ins by status"
        className="w-1/2"
      />

      {summaries.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No check-ins yet. Submissions will wait here until you review them.
        </p>
      ) : visible.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No {filter === 'submitted' ? 'submitted' : 'reviewed'} check-ins in this filter.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((summary) => (
            <button
              key={summary.client.id}
              type="button"
              onClick={() => setSelected(summary)}
              className="bg-card hover:bg-muted/50 focus-ring flex flex-col gap-3 rounded-md border p-4 text-left transition-all duration-150 hover:shadow-sm active:scale-[0.98]"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="truncate font-medium">{summary.client.name}</h3>
                {summary.hasUnreviewed ? (
                  <Badge variant="secondary">Submitted</Badge>
                ) : (
                  <Badge className="bg-success/10 text-success">Reviewed</Badge>
                )}
              </div>
              <p className="text-muted-foreground text-xs">
                Submitted {formatDate(summary.latestDate)}
              </p>
              <div>
                <Badge variant="outline">
                  {summary.changedCount} {summary.changedCount === 1 ? 'item' : 'items'} changed
                </Badge>
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <ClientCheckInModal
          client={selected.client}
          checkIns={selected.checkIns}
          plansById={plansById}
          open={selected !== null}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
