import type { ReactElement } from 'react'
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

export function AssignPlanDialog({ template, onClose }: AssignPlanDialogProps): ReactElement {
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
            push('This template no longer exists')
            onClose()
            return
          }
          const clientName = clients?.clients.find((client) => client.id === values.clientId)?.name
          push(clientName ? `${template.title} assigned to ${clientName}` : 'Plan assigned')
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
          <DialogTitle>Assign {template?.title}</DialogTitle>
          <DialogDescription>
            Creates a copy of this template as the client&apos;s active plan.
          </DialogDescription>
        </DialogHeader>
        {isPending ? (
          <Skeleton className="h-48" />
        ) : isError || !clients ? (
          <QueryErrorState
            message="Couldn't load clients. Please try again."
            onRetry={() => refetch()}
          />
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
