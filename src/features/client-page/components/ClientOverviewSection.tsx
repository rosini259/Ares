import type { ReactElement } from 'react'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { Plan } from '@/data/types'
import { ClientActivitySection } from '@/features/client-page/components/ClientActivitySection'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { getWeightChange } from '@/features/check-ins/checkInStats'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { PLAN_TYPE_LABELS } from '@/lib/planPresets'
import { formatDate, formatSigned } from '@/lib/utils'

interface WeightSummaryProps {
  weightChange: number | null
  latestWeight: number | undefined
}

function WeightSummary({ weightChange, latestWeight }: WeightSummaryProps): ReactElement {
  if (latestWeight === undefined) {
    return <p className="text-muted-foreground text-sm">No weight recorded yet.</p>
  }
  return (
    <p className="text-lg font-medium">
      {weightChange !== null ? (
        <span>
          {formatSigned(weightChange)} kg <span className="text-muted-foreground text-sm">→</span>{' '}
          {latestWeight} kg
        </span>
      ) : (
        <span>{latestWeight} kg</span>
      )}
    </p>
  )
}

interface AssignedPlansProps {
  plans: Plan[]
}

function AssignedPlans({ plans }: AssignedPlansProps): ReactElement {
  if (plans.length === 0) {
    return <p className="text-muted-foreground text-sm">No assigned plans yet.</p>
  }
  return (
    <div className="grid gap-3">
      {plans.map((plan) => (
        <div key={plan.id} className="bg-card grid gap-2 rounded-md border p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{plan.title}</p>
            <Badge variant="secondary">{PLAN_TYPE_LABELS[plan.type]}</Badge>
            {plan.isActive && <Badge className="bg-success/10 text-success">Active</Badge>}
          </div>
          {plan.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {plan.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          <p className="text-muted-foreground text-xs">Assigned {formatDate(plan.createdAt)}</p>
        </div>
      ))}
    </div>
  )
}

interface ClientOverviewSectionProps {
  clientId: string
}

export function ClientOverviewSection({ clientId }: ClientOverviewSectionProps): ReactElement {
  const checkInsQuery = useCheckIns(clientId)
  const plansQuery = usePlansForClient(clientId)

  if (checkInsQuery.isPending || plansQuery.isPending) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    )
  }

  if (checkInsQuery.isError || plansQuery.isError) {
    return (
      <QueryErrorState
        message="Couldn't load this client's overview. Please try again."
        onRetry={() => retryFailedQueries(checkInsQuery, plansQuery)}
      />
    )
  }

  const checkIns = checkInsQuery.data
  const plans = plansQuery.data
  const weightChange = getWeightChange(checkIns ?? [])
  const latestWeight = checkIns
    ?.flatMap((checkIn) =>
      checkIn.nutritionLog?.bodyWeight !== undefined ? [checkIn.nutritionLog.bodyWeight] : [],
    )
    .at(-1)

  const sortedPlans = (plans ?? []).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  return (
    <div className="grid gap-6">
      <section aria-labelledby="overview-weight-heading" className="bg-card rounded-md border p-4">
        <h2 id="overview-weight-heading" className="font-heading mb-2 font-semibold">
          Weight change
        </h2>
        <WeightSummary weightChange={weightChange} latestWeight={latestWeight} />
      </section>

      <section aria-labelledby="overview-plans-heading">
        <h2 id="overview-plans-heading" className="font-heading mb-3 text-lg font-semibold">
          Assigned plans
        </h2>
        <AssignedPlans plans={sortedPlans} />
      </section>

      <ClientActivitySection clientId={clientId} />
    </div>
  )
}
