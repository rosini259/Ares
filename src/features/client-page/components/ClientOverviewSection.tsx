import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { Plan } from '@/data/types'
import { ClientActivitySection } from '@/features/client-page/components/ClientActivitySection'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { getWeightChange } from '@/features/check-ins/checkInStats'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { formatDecimal } from '@/i18n/format'
import { planTagLabel, planTypeLabel } from '@/lib/presetLabels'
import { formatDate, formatSigned } from '@/lib/utils'

interface WeightSummaryProps {
  weightChange: number | null
  latestWeight: number | undefined
}

function WeightSummary({ weightChange, latestWeight }: WeightSummaryProps) {
  const { t } = useTranslation()
  if (latestWeight === undefined) {
    return <p className="text-muted-foreground text-sm">{t('clientPage:overview.noWeight')}</p>
  }
  const latest = t('clientPage:overview.weightKg', { value: formatDecimal(latestWeight) })
  return (
    <p className="text-lg font-medium">
      {weightChange !== null ? (
        <span>
          {t('clientPage:overview.weightKg', { value: formatSigned(weightChange) })}{' '}
          <span className="text-muted-foreground inline-block text-sm rtl:rotate-180">→</span>{' '}
          {latest}
        </span>
      ) : (
        <span>{latest}</span>
      )}
    </p>
  )
}

interface AssignedPlansProps {
  plans: Plan[]
}

function AssignedPlans({ plans }: AssignedPlansProps) {
  const { t } = useTranslation()
  if (plans.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('clientPage:overview.noPlans')}</p>
  }
  return (
    <div className="grid gap-3">
      {plans.map((plan) => (
        <div key={plan.id} className="bg-card grid gap-2 rounded-md border p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{plan.title}</p>
            <Badge variant="secondary">{planTypeLabel(t, plan.type)}</Badge>
            {plan.isActive && (
              <Badge className="bg-success/10 text-success">
                {t('clientPage:overview.active')}
              </Badge>
            )}
          </div>
          {plan.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {plan.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {planTagLabel(t, tag)}
                </Badge>
              ))}
            </div>
          )}
          <p className="text-muted-foreground text-xs">
            {t('clientPage:overview.assignedOn', { date: formatDate(plan.createdAt) })}
          </p>
        </div>
      ))}
    </div>
  )
}

interface ClientOverviewSectionProps {
  clientId: string
}

export function ClientOverviewSection({ clientId }: ClientOverviewSectionProps) {
  const { t } = useTranslation()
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
        message={t('clientPage:overview.loadError')}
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
          {t('clientPage:overview.weightChange')}
        </h2>
        <WeightSummary weightChange={weightChange} latestWeight={latestWeight} />
      </section>

      <section aria-labelledby="overview-plans-heading">
        <h2 id="overview-plans-heading" className="font-heading mb-3 text-lg font-semibold">
          {t('clientPage:overview.assignedPlans')}
        </h2>
        <AssignedPlans plans={sortedPlans} />
      </section>

      <ClientActivitySection clientId={clientId} />
    </div>
  )
}
