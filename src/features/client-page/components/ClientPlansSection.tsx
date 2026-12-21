import type { ReactElement } from 'react'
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
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { Plan, PlanType } from '@/data/types'
import { ComplianceCard } from '@/features/progress/components/ComplianceCard'
import { useDeletePlan } from '@/features/plans/hooks/useDeletePlan'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { useActionToastStore } from '@/stores/actionToastStore'
import { EditPlanDialog } from '@/features/plans/components/EditPlanDialog'
import { PlanCard } from '@/features/plans/components/PlanCard'

const TYPE_ORDER: PlanType[] = ['workout', 'nutrition', 'cardio']

const TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

interface ClientPlansSectionProps {
  clientId: string
}

export function ClientPlansSection({ clientId }: ClientPlansSectionProps): ReactElement {
  const { data: plans, isPending, isError, refetch } = usePlansForClient(clientId)
  const deletePlanMutation = useDeletePlan()
  const push = useActionToastStore((s) => s.push)
  const [editTarget, setEditTarget] = useState<Plan | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null)

  function handleDeletePlan() {
    if (!deleteTarget) {
      return
    }
    deletePlanMutation.mutate(
      { planId: deleteTarget.id, clientId: deleteTarget.clientId, coachId: deleteTarget.coachId },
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
    <section aria-labelledby="client-plans-heading">
      <h2 id="client-plans-heading" className="font-heading mb-3 text-xl font-semibold">
        Plans
      </h2>
      {!isPending && plans && plans.length > 0 && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TYPE_ORDER.filter((type) => plans.some((plan) => plan.type === type)).map((type) => (
            <ComplianceCard
              key={type}
              clientId={clientId}
              planType={type}
              label={TYPE_LABELS[type]}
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
        <div className="flex flex-col items-start gap-3 rounded-md border p-6">
          <p className="text-sm">Couldn&apos;t load this client&apos;s plans. Please try again.</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : plans && plans.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} onEdit={setEditTarget} onDelete={setDeleteTarget} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">This client has no assigned plans yet.</p>
      )}

      {editTarget && (
        <EditPlanDialog
          plan={editTarget}
          open={editTarget !== null}
          onClose={() => setEditTarget(null)}
          mode="assigned"
        />
      )}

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
                This deletes the plan. Existing check-ins for this plan are kept.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="destructive-base"
                onClick={handleDeletePlan}
                disabled={deletePlanMutation.isPending}
              >
                Delete plan
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </section>
  )
}
