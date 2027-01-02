import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { BodyMeasurementFormInput } from '@/lib/validation/progress'

const FIELDS = [
  { key: 'waist' as const, id: 'measurement-waist' },
  { key: 'chest' as const, id: 'measurement-chest' },
  { key: 'hips' as const, id: 'measurement-hips' },
  { key: 'arms' as const, id: 'measurement-arms' },
  { key: 'thighs' as const, id: 'measurement-thighs' },
]

interface MeasurementFieldsProps {
  register: UseFormRegister<BodyMeasurementFormInput>
  errors: FieldErrors<BodyMeasurementFormInput>
}

export function MeasurementFields({ register, errors }: MeasurementFieldsProps) {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-2 gap-4">
      {FIELDS.map((field) => {
        const error = errors[field.key]
        return (
          <div key={field.key} className="grid gap-1.5">
            <Label htmlFor={field.id}>{t(`progress:measurements.fields.${field.key}`)}</Label>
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
