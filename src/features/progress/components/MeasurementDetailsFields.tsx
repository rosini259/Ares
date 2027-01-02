import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DatePicker } from '@/components/ui/date-picker'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { BodyMeasurementFormInput } from '@/lib/validation/progress'

interface MeasurementDetailsFieldsProps {
  register: UseFormRegister<BodyMeasurementFormInput>
  control: Control<BodyMeasurementFormInput>
  errors: FieldErrors<BodyMeasurementFormInput>
}

export function MeasurementDetailsFields({
  register,
  control,
  errors,
}: MeasurementDetailsFieldsProps) {
  const { t } = useTranslation()
  return (
    <>
      <div className="grid gap-1.5">
        <Label htmlFor="measurement-date">{t('progress:measurementDialog.date')}</Label>
        <Controller
          control={control}
          name="date"
          render={({ field }) => (
            <DatePicker
              id="measurement-date"
              value={field.value ?? ''}
              onChange={field.onChange}
              ariaInvalid={errors.date ? true : undefined}
              ariaDescribedBy={errors.date ? 'measurement-date-error' : undefined}
            />
          )}
        />
        {errors.date && (
          <p id="measurement-date-error" role="alert" className="text-destructive-text text-xs">
            {errors.date.message}
          </p>
        )}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="measurement-notes">{t('progress:measurementDialog.notes')}</Label>
        <Textarea
          id="measurement-notes"
          placeholder={t('progress:measurementDialog.notesPlaceholder')}
          {...register('notes')}
        />
        <p className="text-muted-foreground text-xs">
          {t('progress:measurementDialog.coachNoteHint')}
        </p>
        <Controller
          control={control}
          name="noteVisibleToClient"
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <Switch
                id="measurement-note-visible"
                checked={field.value ?? false}
                onCheckedChange={field.onChange}
              />
              <Label htmlFor="measurement-note-visible" className="text-sm font-normal">
                {t('progress:measurementDialog.share')}
              </Label>
            </div>
          )}
        />
      </div>
    </>
  )
}
