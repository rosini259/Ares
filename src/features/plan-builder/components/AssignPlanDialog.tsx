import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import type { Plan } from '@/data/types'
import { useClients } from '@/features/clients/hooks/useClients'
import type { AssignPlanValues } from '@/lib/validation/plan'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAssignPlanToClient } from '../hooks/useAssignPlanToClient'
import { AssignPlanForm } from './AssignPlanForm'

interface AssignPlanDialogProps {
  template: Plan | null
  onClose: () => void
}

export function AssignPlanDialog({ template, onClose }: AssignPlanDialogProps) {
  const { t } = useTranslation()
  const assignPlan = useAssignPlanToClient()
  const push = useActionToastStore((s) => s.push)
  const {
    data: clients,
    isPending,
    isError,
    refetch,
  } = useClients({
    query: '',
    status: 'active',
    page: 1,
    pageSize: Number.MAX_SAFE_INTEGER,
  })

  function handleAssign(values: AssignPlanValues) {
    if (!template) {
      return
    }
    assignPlan.mutate(
      {
        planId: template.id,
        clientId: values.clientId,
        checkpointDate: values.checkpointDate,
        checkInFrequency: values.checkInFrequency,
      },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('plans:common.missingTemplate'))
            onClose()
            return
          }
          const clientName = clients?.clients.find((client) => client.id === values.clientId)?.name
          push(
            clientName
              ? t('plans:assign.assignedTo', { title: template.title, name: clientName })
              : t('plans:assign.assigned'),
          )
          onClose()
        },
      },
    )
  }

  return (
    <Dialog
      open={template !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('plans:assign.title', { title: template?.title ?? '' })}</DialogTitle>
          <DialogDescription>{t('plans:assign.description')}</DialogDescription>
        </DialogHeader>
        {isPending ? (
          <Skeleton className="h-48" />
        ) : isError || !clients ? (
          <QueryErrorState message={t('plans:assign.clientsLoadError')} onRetry={() => refetch()} />
        ) : (
          <AssignPlanForm
            clients={clients.clients}
            isSubmitting={assignPlan.isPending}
            onSubmit={handleAssign}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
