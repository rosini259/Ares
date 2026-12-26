import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SegmentedControl } from '@/components/ui/segmented'
import type { Client } from '@/data/types'
import { assignPlanSchema, type AssignPlanValues } from '@/lib/validation/plan'

const FREQUENCY_OPTIONS: { value: AssignPlanValues['checkInFrequency']; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

interface AssignPlanFormProps {
  clients: Client[]
  isSubmitting: boolean
  onSubmit: (values: AssignPlanValues) => void
}

export function AssignPlanForm({
  clients,
  isSubmitting,
  onSubmit,
}: AssignPlanFormProps): ReactElement {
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <FormField id="assign-client" label="Client" error={errors.clientId?.message}>
        {(aria) => (
          <Controller
            control={control}
            name="clientId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger {...aria}>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}
      </FormField>

      <FormField
        id="assign-checkpoint"
        label="Checkpoint date"
        error={errors.checkpointDate?.message}
      >
        {(aria) => (
          <Controller
            control={control}
            name="checkpointDate"
            render={({ field }) => (
              <DatePicker
                {...aria}
                value={field.value}
                onChange={field.onChange}
                minDate={todayISO()}
              />
            )}
          />
        )}
      </FormField>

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

      <Button type="submit" disabled={!isDirty || isSubmitting}>
        Assign to client
      </Button>
    </form>
  )
}
