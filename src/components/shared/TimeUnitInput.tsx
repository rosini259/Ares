import type { ReactElement } from 'react'
import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type TimeUnit = 'seconds' | 'minutes'

interface TimeUnitInputProps {
  name: string
  id: string
  label: string
  error?: string
}

const UNIT_OPTIONS: { value: TimeUnit; label: string }[] = [
  { value: 'seconds', label: 'sec' },
  { value: 'minutes', label: 'min' },
]

export function TimeUnitInput({ name, id, label, error }: TimeUnitInputProps): ReactElement {
  const { watch, setValue } = useFormContext()
  const [unit, setUnit] = useState<TimeUnit>('seconds')
  const seconds = watch(name) as number | undefined
  const unitFactor = unit === 'minutes' ? 60 : 1
  const displayValue = seconds == null ? '' : seconds / unitFactor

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
        <div role="group" aria-label={`${label} unit`} className="flex rounded-md border p-1">
          {UNIT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={unit === option.value}
              onClick={() => setUnit(option.value)}
              className={cn(
                'focus-ring rounded px-2 text-sm font-medium transition-colors duration-150',
                unit === option.value
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  )
}
