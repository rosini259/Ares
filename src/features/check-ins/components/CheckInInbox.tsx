import { useState } from 'react'
import { MotionGrid, MotionGridItem } from '@/components/shared/MotionGrid'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Badge } from '@/components/ui/badge'
import { SegmentedControl } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDate } from '@/lib/utils'
import { useAllCheckIns } from '@/features/check-ins/hooks/useAllCheckIns'
import { useClients } from '@/features/clients/hooks/useClients'
import { usePlansForCoach } from '@/features/plans/hooks/usePlansForCoach'
import { buildClientSummaries } from '../checkInSummaries'
import { ClientCheckInModal } from './ClientCheckInModal'

const ALL_CLIENTS_PAGE_SIZE = Number.MAX_SAFE_INTEGER

type StatusFilter = 'all' | 'submitted' | 'reviewed'

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'reviewed', label: 'Reviewed' },
]

interface CheckInInboxProps {
  coachId: string
}

export function CheckInInbox({ coachId }: CheckInInboxProps) {
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
  const checkInsQuery = useAllCheckIns(coachId)
  const plansQuery = usePlansForCoach(coachId)
  const clientsQuery = useClients({
    query: '',
    status: 'all',
    page: 1,
    pageSize: ALL_CLIENTS_PAGE_SIZE,
  })

  const checkIns = checkInsQuery.data
  const plans = plansQuery.data
  const clientsData = clientsQuery.data

  if (checkInsQuery.isPending || plansQuery.isPending || clientsQuery.isPending) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-9" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    )
  }

  if (checkInsQuery.isError || plansQuery.isError || clientsQuery.isError) {
    return (
      <QueryErrorState
        message="Couldn't load check-ins. Please try again."
        onRetry={() => retryFailedQueries(checkInsQuery, plansQuery, clientsQuery)}
      />
    )
  }

  const plansById = new Map((plans ?? []).map((plan) => [plan.id, plan]))
  const clientsById = new Map((clientsData?.clients ?? []).map((client) => [client.id, client]))
  const summaries = buildClientSummaries(checkIns ?? [], plansById, clientsById)
  const selected = selectedClientId
    ? (summaries.find((summary) => summary.client.id === selectedClientId) ?? null)
    : null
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
        <MotionGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((summary) => (
            <MotionGridItem key={summary.client.id} className="h-full">
              <button
                type="button"
                onClick={() => setSelectedClientId(summary.client.id)}
                className="card-interactive flex h-full w-full flex-col gap-3 text-left"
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
            </MotionGridItem>
          ))}
        </MotionGrid>
      )}

      {selected && (
        <ClientCheckInModal
          client={selected.client}
          checkIns={selected.checkIns}
          plansById={plansById}
          open={selected !== null}
          onClose={() => setSelectedClientId(null)}
        />
      )}
    </div>
  )
}
