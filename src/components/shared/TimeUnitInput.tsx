import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SegmentedControl } from '@/components/ui/segmented'

type TimeUnit = 'seconds' | 'minutes'

interface TimeUnitInputProps {
  name: string
  id: string
  label: string
  error?: string
}

export function TimeUnitInput({ name, id, label, error }: TimeUnitInputProps) {
  const { t } = useTranslation()
  const { watch, setValue } = useFormContext()
  const [unit, setUnit] = useState<TimeUnit>('seconds')
  const watchedSeconds = watch(name)
  const seconds = typeof watchedSeconds === 'number' ? watchedSeconds : undefined
  const unitFactor = unit === 'minutes' ? 60 : 1
  const displayValue = seconds == null ? '' : seconds / unitFactor

  const unitOptions: { value: TimeUnit; label: string }[] = [
    { value: 'seconds', label: t('common:timeUnit.seconds') },
    { value: 'minutes', label: t('common:timeUnit.minutes') },
  ]

  function handleChange(raw: string) {
    if (raw === '') {
      setValue(name, undefined, { shouldDirty: true, shouldValidate: true })
      return
    }
    const parsed = Number(raw)
    setValue(name, parsed * unitFactor, { shouldDirty: true, shouldValidate: true })
  }

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-stretch gap-1">
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          value={displayValue}
          onChange={(event) => handleChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1"
        />
        <SegmentedControl
          value={unit}
          onChange={setUnit}
          options={unitOptions}
          label={t('common:timeUnit.unitLabel', { label })}
          className="w-auto"
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-destructive-text text-xs">
          {error}
        </p>
      )}
    </div>
  )
}
