import type { ReactElement } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { BodyMeasurementFormInput } from '@/lib/validation/progress'

const FIELDS = [
  { key: 'waist' as const, label: 'Waist (cm)', id: 'measurement-waist' },
  { key: 'chest' as const, label: 'Chest (cm)', id: 'measurement-chest' },
  { key: 'hips' as const, label: 'Hips (cm)', id: 'measurement-hips' },
  { key: 'arms' as const, label: 'Arms (cm)', id: 'measurement-arms' },
  { key: 'thighs' as const, label: 'Thighs (cm)', id: 'measurement-thighs' },
]

interface MeasurementFieldsProps {
  register: UseFormRegister<BodyMeasurementFormInput>
  errors: FieldErrors<BodyMeasurementFormInput>
}

export function MeasurementFields({ register, errors }: MeasurementFieldsProps): ReactElement {
  return (
    <div className="grid grid-cols-2 gap-4">
      {FIELDS.map((field) => {
        const error = errors[field.key]
        return (
          <div key={field.key} className="grid gap-1.5">
            <Label htmlFor={field.id}>{field.label}</Label>
            <Input
              id={field.id}
              type="number"
              inputMode="decimal"
              step="0.1"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${field.id}-error` : undefined}
              {...register(field.key)}
            />
            {error && (
              <p id={`${field.id}-error`} role="alert" className="text-destructive-text text-xs">
                {error.message}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
