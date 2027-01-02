import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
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
import type { CheckInFrequency, Client } from '@/data/types'
import { cadenceLabel } from '@/lib/presetLabels'
import { assignPlanSchema, type AssignPlanValues } from '@/lib/validation/plan'

const FREQUENCY_VALUES: CheckInFrequency[] = ['daily', 'weekly', 'monthly']

function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

interface AssignPlanFormProps {
  clients: Client[]
  isSubmitting: boolean
  onSubmit: (values: AssignPlanValues) => void
}

export function AssignPlanForm({ clients, isSubmitting, onSubmit }: AssignPlanFormProps) {
  const { t } = useTranslation()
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
  const frequencyOptions = FREQUENCY_VALUES.map((value) => ({
    value,
    label: cadenceLabel(t, value),
  }))

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <FormField
        id="assign-client"
        label={t('plans:assign.client')}
        error={errors.clientId?.message}
      >
        {(aria) => (
          <Controller
            control={control}
            name="clientId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger {...aria}>
                  <SelectValue placeholder={t('plans:assign.selectClient')} />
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
        label={t('plans:assign.checkpointDate')}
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
        <Label>{t('plans:assign.checkInFrequency')}</Label>
        <SegmentedControl
          value={frequency}
          onChange={(next) => setValue('checkInFrequency', next)}
          options={frequencyOptions}
          label={t('plans:assign.checkInFrequency')}
        />
        {errors.checkInFrequency && (
          <p role="alert" className="text-destructive-text text-xs">
            {errors.checkInFrequency.message}
          </p>
        )}
      </div>

      <Button type="submit" disabled={!isDirty || isSubmitting}>
        {t('plans:assign.submit')}
      </Button>
    </form>
  )
}
