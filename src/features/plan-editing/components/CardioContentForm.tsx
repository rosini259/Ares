import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { FormField } from '@/components/shared/FormField'
import { FormSubmitButton } from '@/components/shared/FormSubmitButton'
import { SortableListEditor } from '@/features/plan-editing/components/SortableListEditor'
import { TimeUnitInput } from '@/components/shared/TimeUnitInput'
import { Input } from '@/components/ui/input'
import type { PlanContent } from '@/data/types'
import { formatNumber } from '@/i18n/format'
import { isContentEqual } from '@/lib/utils'
import { cardioContentSchema } from '@/lib/validation/plan'

type CardioFormInput = z.input<typeof cardioContentSchema>
type CardioFormValues = z.infer<typeof cardioContentSchema>

function createCardioExercise(): CardioFormInput['exercises'][number] {
  return { id: crypto.randomUUID(), name: '', durationSeconds: 1800, sets: 1 }
}

const defaultExercises: CardioFormInput['exercises'] = [createCardioExercise()]

interface CardioContentFormProps {
  initialContent?: PlanContent
  submitLabel: string
  isSubmitting: boolean
  error: string | null
  onSubmit: (content: PlanContent) => void
  submitDisabled?: boolean
  onDirtyChange?: (dirty: boolean) => void
}

export function CardioContentForm({
  initialContent,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
  submitDisabled,
  onDirtyChange,
}: CardioContentFormProps) {
  const { t } = useTranslation()
  const parsedInitial = cardioContentSchema.safeParse(initialContent)
  const form = useForm<CardioFormInput, unknown, CardioFormValues>({
    resolver: zodResolver(cardioContentSchema),
    defaultValues: {
      exercises: parsedInitial.success ? parsedInitial.data.exercises : defaultExercises,
    },
  })
  const { control, handleSubmit, register, formState } = form
  const { errors } = formState
  const { fields, append, remove, move } = useFieldArray({ control, name: 'exercises' })
  const watchedContent = useWatch({ control })
  const initialContentRef = useRef<unknown>(
    parsedInitial.success ? parsedInitial.data : { exercises: defaultExercises },
  )

  useEffect(() => {
    onDirtyChange?.(!isContentEqual(watchedContent, initialContentRef.current))
  }, [watchedContent, onDirtyChange])

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <SortableListEditor
          rows={fields}
          rowLabel={(index) => t('plans:common.exerciseRow', { index: formatNumber(index + 1) })}
          removeAriaLabel={(index) =>
            t('plans:common.removeExercise', { index: formatNumber(index + 1) })
          }
          onReorder={move}
          onRemove={remove}
          onAdd={() => append(createCardioExercise())}
          addLabel={t('plans:common.addExercise')}
          canRemove={() => fields.length > 1}
        >
          {(_, index) => (
            <div className="grid gap-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  id={`cardio-exercise-${index}-name`}
                  label={t('plans:common.exerciseName')}
                  error={errors.exercises?.[index]?.name?.message}
                >
                  {(aria) => <Input {...aria} {...register(`exercises.${index}.name`)} />}
                </FormField>
                <FormField
                  id={`cardio-exercise-${index}-sets`}
                  label={t('plans:common.sets')}
                  error={errors.exercises?.[index]?.sets?.message}
                >
                  {(aria) => (
                    <Input
                      {...aria}
                      type="number"
                      inputMode="numeric"
                      {...register(`exercises.${index}.sets`)}
                    />
                  )}
                </FormField>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  id={`cardio-exercise-${index}-reps`}
                  label={t('plans:common.reps')}
                  error={errors.exercises?.[index]?.reps?.message}
                >
                  {(aria) => (
                    <Input
                      {...aria}
                      type="number"
                      inputMode="numeric"
                      {...register(`exercises.${index}.reps`)}
                    />
                  )}
                </FormField>
                <TimeUnitInput
                  name={`exercises.${index}.durationSeconds`}
                  id={`cardio-exercise-${index}-duration`}
                  label={t('plans:common.duration')}
                  error={errors.exercises?.[index]?.durationSeconds?.message}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  id={`cardio-exercise-${index}-calories`}
                  label={t('plans:common.targetCalories')}
                  error={errors.exercises?.[index]?.targetCalories?.message}
                >
                  {(aria) => (
                    <Input
                      {...aria}
                      type="number"
                      inputMode="numeric"
                      {...register(`exercises.${index}.targetCalories`)}
                    />
                  )}
                </FormField>
                <FormField id={`cardio-exercise-${index}-notes`} label={t('plans:common.notes')}>
                  {(aria) => <Input {...aria} {...register(`exercises.${index}.notes`)} />}
                </FormField>
              </div>
            </div>
          )}
        </SortableListEditor>

        <FormSubmitButton
          label={submitLabel}
          isSubmitting={isSubmitting}
          error={error}
          disabled={submitDisabled}
        />
      </form>
    </FormProvider>
  )
}
