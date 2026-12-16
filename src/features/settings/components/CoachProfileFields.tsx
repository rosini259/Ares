import type { ReactElement } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { FormField } from '@/components/shared/FormField'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { BIO_MAX_LENGTH, type CoachProfileValues } from '@/lib/validation/coach'

interface CoachProfileFieldsProps {
  register: UseFormRegister<CoachProfileValues>
  errors: FieldErrors<CoachProfileValues>
  bioLength: number
}

export function CoachProfileFields({
  register,
  errors,
  bioLength,
}: CoachProfileFieldsProps): ReactElement {
  return (
    <>
      <FormField id="coach-name" label="Name" error={errors.name?.message}>
        {(aria) => <Input {...aria} {...register('name')} />}
      </FormField>
      <FormField id="coach-email" label="Email" error={errors.email?.message}>
        {(aria) => <Input {...aria} type="email" {...register('email')} />}
      </FormField>
      <div className="grid gap-1.5">
        <Label htmlFor="coach-bio">Bio</Label>
        <Textarea
          id="coach-bio"
          rows={4}
          maxLength={BIO_MAX_LENGTH}
          aria-invalid={errors.bio ? true : undefined}
          aria-describedby={errors.bio ? 'coach-bio-hint coach-bio-error' : 'coach-bio-hint'}
          {...register('bio')}
        />
        <div className="flex items-center justify-between gap-2">
          <p id="coach-bio-hint" className="text-muted-foreground text-xs">
            Up to {BIO_MAX_LENGTH} characters.
          </p>
          <p className="text-muted-foreground text-xs" aria-hidden="true">
            {bioLength}/{BIO_MAX_LENGTH}
          </p>
        </div>
        {errors.bio ? (
          <p id="coach-bio-error" role="alert" className="text-destructive-text text-xs">
            {errors.bio.message}
          </p>
        ) : null}
      </div>
    </>
  )
}
