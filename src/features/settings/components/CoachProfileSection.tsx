import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Coach } from '@/data/types'
import { useActionToastStore } from '@/stores/actionToastStore'
import { coachProfileSchema, type CoachProfileValues } from '@/lib/validation/coach'
import { useUpdateCoachProfile } from '../hooks/useUpdateCoachProfile'
import { CoachPhotoField } from './CoachPhotoField'
import { CoachProfileFields } from './CoachProfileFields'

interface CoachProfileSectionProps {
  coach: Coach
}

export function CoachProfileSection({ coach }: CoachProfileSectionProps): ReactElement {
  const updateProfile = useUpdateCoachProfile()
  const push = useActionToastStore((s) => s.push)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<CoachProfileValues>({
    resolver: zodResolver(coachProfileSchema),
    defaultValues: {
      name: coach.name,
      email: coach.email,
      bio: coach.bio ?? '',
      photoUrl: coach.photoUrl ?? '',
    },
  })

  const photoUrl = watch('photoUrl') ?? ''
  const bioLength = watch('bio')?.length ?? 0

  useEffect(() => {
    reset({
      name: coach.name,
      email: coach.email,
      bio: coach.bio ?? '',
      photoUrl: coach.photoUrl ?? '',
    })
  }, [coach.name, coach.email, coach.bio, coach.photoUrl, reset])

  function handleSave(values: CoachProfileValues): void {
    updateProfile.mutate(
      {
        coachId: coach.id,
        name: values.name,
        email: values.email,
        bio: values.bio ? values.bio : undefined,
        photoUrl: values.photoUrl ? values.photoUrl : undefined,
      },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push('Coach profile not found')
            return
          }
          reset(values)
          push('Profile updated')
        },
      },
    )
  }

  return (
    <section aria-labelledby="settings-profile-heading">
      <h2 id="settings-profile-heading" className="font-heading mb-3 text-lg font-semibold">
        Profile
      </h2>
      <form
        onSubmit={handleSubmit(handleSave)}
        className="bg-card grid gap-4 rounded-md border p-4"
        noValidate
      >
        <CoachPhotoField
          coachName={coach.name}
          photoUrl={photoUrl}
          onChange={(nextPhotoUrl) =>
            setValue('photoUrl', nextPhotoUrl, { shouldDirty: true, shouldValidate: true })
          }
        />
        <CoachProfileFields register={register} errors={errors} bioLength={bioLength} />
        <div className="flex justify-end">
          <Button type="submit" disabled={!isDirty || updateProfile.isPending}>
            {updateProfile.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            )}
            {updateProfile.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </section>
  )
}
