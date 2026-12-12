import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { Plan } from '@/data/types'
import { useCoach } from '@/features/settings/hooks/useCoach'
import { useDeletePlan } from '@/features/plans/hooks/useDeletePlan'
import { usePlanTemplates } from '@/features/plan-builder/hooks/usePlanTemplates'
import { AssignPlanDialog } from '@/features/plan-builder/components/AssignPlanDialog'
import { NewPlanDialog } from '@/features/plan-builder/components/NewPlanDialog'
import { PlanTemplateCard } from '@/features/plan-builder/components/PlanTemplateCard'
import { EditPlanDialog } from '@/features/plans/components/EditPlanDialog'
import { useActionToastStore } from '@/stores/actionToastStore'

function PlanBuilderPage() {
  const { data: coach } = useCoach()
  const { data: templates, isPending, isError, refetch } = usePlanTemplates(coach?.id ?? '')
  const deleteTemplate = useDeletePlan()
  const push = useActionToastStore((s) => s.push)
  const [editTarget, setEditTarget] = useState<Plan | null>(null)
  const [assignTarget, setAssignTarget] = useState<Plan | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null)

  function handleDeleteTemplate() {
    if (!deleteTarget || !coach) {
      return
    }
    deleteTemplate.mutate(
      { planId: deleteTarget.id, clientId: null, coachId: coach.id },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push('This plan no longer exists')
            setDeleteTarget(null)
            return
          }
          push(`${deleteTarget.title} deleted`)
          setDeleteTarget(null)
        },
      },
    )
  }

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
        <div className="flex flex-col items-start gap-3 rounded-md border p-6">
          <p className="text-sm">Couldn&apos;t load plans. Please try again.</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : templates && templates.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <PlanTemplateCard
              key={template.id}
              template={template}
              onEdit={setEditTarget}
              onAssign={setAssignTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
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

      {deleteTarget && (
        <AlertDialog
          open={deleteTarget !== null}
          onOpenChange={(open) => {
            if (!open) {
              setDeleteTarget(null)
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {deleteTarget.title}?</AlertDialogTitle>
              <AlertDialogDescription>
                Deletes this plan. Client plans assigned from it are copies and are not affected.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="destructive-base"
                onClick={handleDeleteTemplate}
                disabled={deleteTemplate.isPending}
              >
                Delete plan
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </PageContainer>
  )
}

export const Route = createFileRoute('/plan-builder/')({
  component: PlanBuilderPage,
})
