import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DatePicker } from '@/components/ui/date-picker'
import { SegmentedControl } from '@/components/ui/segmented'
import type { Plan } from '@/data/types'
import { useClients } from '@/features/clients/hooks/useClients'
import { assignPlanSchema, type AssignPlanValues } from '@/lib/validation/plan'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAssignPlanToClient } from '../hooks/useAssignPlanToClient'

interface AssignPlanDialogProps {
  template: Plan | null
  onClose: () => void
}

const FREQUENCY_OPTIONS: { value: AssignPlanValues['checkInFrequency']; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function AssignPlanDialog({ template, onClose }: AssignPlanDialogProps): ReactElement {
  const assignPlan = useAssignPlanToClient()
  const push = useActionToastStore((s) => s.push)
  const { data: clients, isPending } = useClients({
    query: '',
    status: 'active',
    page: 1,
    pageSize: Number.MAX_SAFE_INTEGER,
  })

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<AssignPlanValues>({
    resolver: zodResolver(assignPlanSchema),
    defaultValues: { clientId: '', checkpointDate: '', checkInFrequency: 'weekly' },
  })
  const frequency = watch('checkInFrequency')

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
        {isPending || !clients ? (
          <Skeleton className="h-48" />
        ) : (
          <form onSubmit={handleSubmit(handleAssign)} className="grid gap-4" noValidate>
            <div className="grid gap-1.5">
              <Label htmlFor="assign-client">Client</Label>
              <Controller
                control={control}
                name="clientId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="assign-client"
                      aria-invalid={errors.clientId ? true : undefined}
                      aria-describedby={errors.clientId ? 'assign-client-error' : undefined}
                    >
                      <SelectValue placeholder="Select a client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.clientId && (
                <p id="assign-client-error" role="alert" className="text-destructive-text text-xs">
                  {errors.clientId.message}
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="assign-checkpoint">Checkpoint date</Label>
              <Controller
                control={control}
                name="checkpointDate"
                render={({ field }) => (
                  <DatePicker
                    id="assign-checkpoint"
                    value={field.value}
                    onChange={field.onChange}
                    minDate={todayISO()}
                    aria-invalid={errors.checkpointDate ? true : undefined}
                    aria-describedby={errors.checkpointDate ? 'assign-checkpoint-error' : undefined}
                  />
                )}
              />
              {errors.checkpointDate && (
                <p
                  id="assign-checkpoint-error"
                  role="alert"
                  className="text-destructive-text text-xs"
                >
                  {errors.checkpointDate.message}
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label>Check-in frequency</Label>
              <SegmentedControl
                value={frequency}
                onChange={(next) => setValue('checkInFrequency', next)}
                options={FREQUENCY_OPTIONS}
                label="Check-in frequency"
              />
              {errors.checkInFrequency && (
                <p role="alert" className="text-destructive-text text-xs">
                  {errors.checkInFrequency.message}
                </p>
              )}
            </div>

            <Button type="submit" disabled={!isDirty || assignPlan.isPending}>
              Assign to client
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
