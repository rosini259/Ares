import type { ReactElement } from 'react'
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
import type { Plan } from '@/data/types'
import { useDeletePlan } from '@/features/plans/hooks/useDeletePlan'
import { useActionToastStore } from '@/stores/actionToastStore'

interface DeletePlanDialogProps {
  plan: Plan | null
  onClose: () => void
}

interface DeleteCopy {
  title: string
  description: string
  action: string
}

function getDeleteCopy(plan: Plan | null): DeleteCopy {
  if (!plan) {
    return { title: 'Delete plan?', description: '', action: 'Delete plan' }
  }
  if (plan.clientId === null) {
    return {
      title: `Delete template "${plan.title}"?`,
      description:
        'This deletes the template only. Plans already assigned to clients are copies and are not affected.',
      action: 'Delete template',
    }
  }
  return {
    title: `Delete "${plan.title}"?`,
    description: 'This deletes the plan assigned to this client. Its existing check-ins are kept.',
    action: 'Delete plan',
  }
}

export function DeletePlanDialog({ plan, onClose }: DeletePlanDialogProps): ReactElement {
  const deletePlan = useDeletePlan()
  const push = useActionToastStore((s) => s.push)
  const copy = getDeleteCopy(plan)

  function handleDelete(): void {
    if (!plan) {
      return
    }
    deletePlan.mutate(
      { planId: plan.id, clientId: plan.clientId, coachId: plan.coachId },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push('This plan no longer exists')
            onClose()
            return
          }
          push(`${plan.title} deleted`)
          onClose()
        },
      },
    )
  }

  return (
    <AlertDialog
      open={plan !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title}</AlertDialogTitle>
          <AlertDialogDescription>{copy.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="destructive-base"
            onClick={handleDelete}
            disabled={deletePlan.isPending}
          >
            {copy.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
