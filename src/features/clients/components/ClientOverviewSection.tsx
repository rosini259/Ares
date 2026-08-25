import type { ReactElement } from 'react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlanType } from '@/data/types'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { getWeightChange } from '@/features/check-ins/checkInStats'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { formatDate } from '@/lib/utils'

const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

interface ClientOverviewSectionProps {
  clientId: string
}

function formatSigned(value: number): string {
  return `${value >= 0 ? '+' : '-'}${Math.abs(value)}`
}

export function ClientOverviewSection({ clientId }: ClientOverviewSectionProps): ReactElement {
  const { data: checkIns, isPending: checkInsPending } = useCheckIns(clientId)
  const { data: plans, isPending: plansPending } = usePlansForClient(clientId)

  if (checkInsPending || plansPending) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    )
  }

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
        {latestWeight !== undefined ? (
          <p className="text-lg font-medium">
            {weightChange !== null && latestWeight !== undefined ? (
              <span>
                {formatSigned(weightChange)} kg{' '}
                <span className="text-muted-foreground text-sm">→</span> {latestWeight} kg
              </span>
            ) : (
              <span>{latestWeight} kg</span>
            )}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">No weight recorded yet.</p>
        )}
      </section>

      <section aria-labelledby="overview-plans-heading">
        <h2 id="overview-plans-heading" className="font-heading mb-3 text-lg font-semibold">
          Assigned plans
        </h2>
        {sortedPlans.length > 0 ? (
          <div className="grid gap-3">
            {sortedPlans.map((plan) => (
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
                <p className="text-muted-foreground text-xs">
                  Assigned {formatDate(plan.createdAt)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">No assigned plans yet.</p>
        )}
      </section>
    </div>
  )
}
