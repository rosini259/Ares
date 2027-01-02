import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DatePicker } from '@/components/ui/date-picker'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { ProgressPhotoFormInput } from '@/lib/validation/progress'
import { PhotoDropzone } from './PhotoDropzone'

interface ProgressPhotoFieldsProps {
  register: UseFormRegister<ProgressPhotoFormInput>
  control: Control<ProgressPhotoFormInput>
  errors: FieldErrors<ProgressPhotoFormInput>
  previewUrl: string | null
  fileError: string | null
  onFile: (dataUrl: string) => void
  onFileError: (message: string | null) => void
}

export function ProgressPhotoFields({
  register,
  control,
  errors,
  previewUrl,
  fileError,
  onFile,
  onFileError,
}: ProgressPhotoFieldsProps) {
  const { t } = useTranslation()
  return (
    <>
      <div className="grid gap-1.5">
        <Label>{t('progress:photoDialog.photo')}</Label>
        <PhotoDropzone previewUrl={previewUrl} onFile={onFile} onError={onFileError} />
        <input type="hidden" {...register('imageUrl')} />
        {(errors.imageUrl || fileError) && (
          <p id="progress-photo-url-error" role="alert" className="text-destructive-text text-xs">
            {fileError ?? errors.imageUrl?.message}
          </p>
        )}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="progress-photo-date">{t('progress:photoDialog.date')}</Label>
        <Controller
          control={control}
          name="date"
          render={({ field }) => (
            <DatePicker
              id="progress-photo-date"
              value={field.value ?? ''}
              onChange={field.onChange}
              ariaInvalid={errors.date ? true : undefined}
              ariaDescribedBy={errors.date ? 'progress-photo-date-error' : undefined}
            />
          )}
        />
        {errors.date && (
          <p id="progress-photo-date-error" role="alert" className="text-destructive-text text-xs">
            {errors.date.message}
          </p>
        )}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="progress-photo-notes">{t('progress:photoDialog.notes')}</Label>
        <Textarea
          id="progress-photo-notes"
          placeholder={t('progress:photoDialog.notesPlaceholder')}
          {...register('notes')}
        />
        <Controller
          control={control}
          name="noteVisibleToClient"
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <Switch
                id="progress-photo-note-visible"
                checked={field.value ?? false}
                onCheckedChange={field.onChange}
              />
              <Label htmlFor="progress-photo-note-visible" className="text-sm font-normal">
                {t('progress:photoDialog.share')}
              </Label>
            </div>
          )}
        />
      </div>
    </>
  )
}
