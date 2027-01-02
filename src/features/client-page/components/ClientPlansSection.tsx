import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { MotionGrid, MotionGridItem } from '@/components/shared/MotionGrid'
import { Skeleton } from '@/components/ui/skeleton'
import type { Plan, PlanType } from '@/data/types'
import { ComplianceCard } from '@/features/progress/components/ComplianceCard'
import { DeletePlanDialog } from '@/features/plans/components/DeletePlanDialog'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { EditPlanDialog } from '@/features/plans/components/EditPlanDialog'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { planTypeLabel } from '@/lib/presetLabels'

const TYPE_ORDER: PlanType[] = ['workout', 'nutrition', 'cardio']

interface ClientPlansSectionProps {
  clientId: string
}

export function ClientPlansSection({ clientId }: ClientPlansSectionProps) {
  const { t } = useTranslation()
  const { data: plans, isPending, isError, refetch } = usePlansForClient(clientId)
  const [editTarget, setEditTarget] = useState<Plan | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null)

  return (
    <section aria-labelledby="client-plans-heading">
      <h2 id="client-plans-heading" className="font-heading mb-3 text-xl font-semibold">
        {t('clientPage:plansSection.heading')}
      </h2>
      {!isPending && plans && plans.length > 0 && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TYPE_ORDER.filter((type) => plans.some((plan) => plan.type === type)).map((type) => (
            <ComplianceCard
              key={type}
              clientId={clientId}
              planType={type}
              label={planTypeLabel(t, type)}
            />
          ))}
        </div>
      )}
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : isError ? (
        <QueryErrorState
          message={t('clientPage:plansSection.loadError')}
          onRetry={() => refetch()}
        />
      ) : plans && plans.length > 0 ? (
        <MotionGrid className="grid gap-4 sm:grid-cols-2">
          {plans.map((plan) => (
            <MotionGridItem key={plan.id} className="h-full">
              <PlanCard plan={plan} onEdit={setEditTarget} onDelete={setDeleteTarget} />
            </MotionGridItem>
          ))}
        </MotionGrid>
      ) : (
        <p className="text-muted-foreground text-sm">{t('clientPage:plansSection.empty')}</p>
      )}

      {editTarget && (
        <EditPlanDialog
          plan={editTarget}
          open={editTarget !== null}
          onClose={() => setEditTarget(null)}
          mode="assigned"
        />
      )}

      <DeletePlanDialog plan={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </section>
  )
}
