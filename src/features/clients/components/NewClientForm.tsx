import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { clientFormSchema, type ClientFormValues } from '@/lib/validation/client'
import { TagPicker } from './TagPicker'

interface NewClientFormProps {
  coachId: string
  isSubmitting: boolean
  error: string | null
  onSubmit: (values: ClientFormValues) => void
}

export function NewClientForm({
  coachId,
  isSubmitting,
  error,
  onSubmit,
}: NewClientFormProps): ReactElement {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: { name: '', phone: '', email: '', intakeNotes: '', tags: [] },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-1.5">
        <Label htmlFor="client-name">Name</Label>
        <Input
          id="client-name"
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'client-name-error' : undefined}
          {...register('name')}
        />
        {errors.name && (
          <p id="client-name-error" role="alert" className="text-destructive-text text-xs">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="client-phone">Phone</Label>
          <Input
            id="client-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? 'client-phone-error' : undefined}
            {...register('phone')}
          />
          {errors.phone && (
            <p id="client-phone-error" role="alert" className="text-destructive-text text-xs">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="client-email">Email</Label>
          <Input
            id="client-email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'client-email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="client-email-error" role="alert" className="text-destructive-text text-xs">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="client-notes">Intake notes</Label>
        <Textarea
          id="client-notes"
          placeholder="Goals, background, anything important."
          {...register('intakeNotes')}
        />
      </div>

      <div className="grid gap-1.5">
        <Label>Tags</Label>
        <Controller
          control={control}
          name="tags"
          render={({ field }) => (
            <TagPicker coachId={coachId} value={field.value} onChange={field.onChange} />
          )}
        />
      </div>

      {error && (
        <p role="alert" className="text-destructive-text text-sm">
          {error}
        </p>
      )}

      <Button type="submit" disabled={!isDirty || isSubmitting}>
        {isSubmitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
        )}
        Create client
      </Button>
    </form>
  )
}
