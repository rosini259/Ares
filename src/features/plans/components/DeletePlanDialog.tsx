import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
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

function getDeleteCopy(plan: Plan | null, t: TFunction): DeleteCopy {
  if (!plan) {
    return {
      title: t('plans:delete.defaultTitle'),
      description: '',
      action: t('plans:delete.defaultAction'),
    }
  }
  if (plan.clientId === null) {
    return {
      title: t('plans:delete.templateTitle', { title: plan.title }),
      description: t('plans:delete.templateDescription'),
      action: t('plans:delete.templateAction'),
    }
  }
  return {
    title: t('plans:delete.planTitle', { title: plan.title }),
    description: t('plans:delete.planDescription'),
    action: t('plans:delete.planAction'),
  }
}

export function DeletePlanDialog({ plan, onClose }: DeletePlanDialogProps) {
  const { t } = useTranslation()
  const deletePlan = useDeletePlan()
  const push = useActionToastStore((s) => s.push)
  const copy = getDeleteCopy(plan, t)

  function handleDelete(): void {
    if (!plan) {
      return
    }
    deletePlan.mutate(
      { planId: plan.id, clientId: plan.clientId, coachId: plan.coachId },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('plans:common.missingPlan'))
            onClose()
            return
          }
          push(t('plans:delete.deletedToast', { title: plan.title }))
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
          <AlertDialogCancel>{t('common:cancel')}</AlertDialogCancel>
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
