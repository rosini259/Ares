import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { MotionGrid, MotionGridItem } from '@/components/shared/MotionGrid'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { retryFailedQueries } from '@/lib/queryRetry'
import type { Plan } from '@/data/types'
import { useCoach } from '@/hooks/useCoach'
import { usePlanTemplates } from '@/features/plan-builder/hooks/usePlanTemplates'
import { AssignPlanDialog } from '@/features/plan-builder/components/AssignPlanDialog'
import { NewPlanDialog } from '@/features/plan-builder/components/NewPlanDialog'
import { PlanTemplateCard } from '@/features/plan-builder/components/PlanTemplateCard'
import { DeletePlanDialog } from '@/features/plans/components/DeletePlanDialog'
import { EditPlanDialog } from '@/features/plans/components/EditPlanDialog'

function PlanBuilderPage() {
  const coachQuery = useCoach()
  const coach = coachQuery.data
  const templatesQuery = usePlanTemplates(coach?.id ?? '')
  const templates = templatesQuery.data
  const isPending = coachQuery.isPending || templatesQuery.isPending
  const isError = coachQuery.isError || templatesQuery.isError
  const [editTarget, setEditTarget] = useState<Plan | null>(null)
  const [assignTarget, setAssignTarget] = useState<Plan | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null)

  return (
    <PageContainer
      title="plan-builder"
      description="Build reusable workout, nutrition, and cardio plans, then assign them to clients."
      actions={<NewPlanDialog />}
    >
      <h2 className="font-heading mb-4 text-lg font-semibold">Your plans</h2>
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : isError ? (
        <QueryErrorState
          message="Couldn't load plans. Please try again."
          onRetry={() => retryFailedQueries(coachQuery, templatesQuery)}
        />
      ) : templates && templates.length > 0 ? (
        <MotionGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <MotionGridItem key={template.id} className="h-full">
              <PlanTemplateCard
                template={template}
                onEdit={setEditTarget}
                onAssign={setAssignTarget}
                onDelete={setDeleteTarget}
              />
            </MotionGridItem>
          ))}
        </MotionGrid>
      ) : (
        <p className="text-muted-foreground text-sm">You have no plans yet.</p>
      )}

      <EditPlanDialog
        plan={editTarget}
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        mode="template"
      />
      <AssignPlanDialog template={assignTarget} onClose={() => setAssignTarget(null)} />
      <DeletePlanDialog plan={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </PageContainer>
  )
}

export const Route = createFileRoute('/plan-builder/')({
  component: PlanBuilderPage,
})
