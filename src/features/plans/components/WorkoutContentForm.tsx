import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect, useRef } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/shared/FormField'
import { SortableListEditor } from '@/features/plans/components/SortableListEditor'
import { TimeUnitInput } from '@/components/shared/TimeUnitInput'
import { Input } from '@/components/ui/input'
import type { PlanContent } from '@/data/types'
import { isContentEqual } from '@/lib/utils'
import { workoutContentSchema } from '@/lib/validation/plan'
import { PlanContentSubmit } from './PlanContentSubmit'

const INTENSITY_METHODS = [
  { key: 'rpe', label: 'RPE' },
  { key: 'rir', label: 'RIR' },
  { key: 'percentage1rm', label: '% of 1RM' },
] as const

type IntensityKey = (typeof INTENSITY_METHODS)[number]['key']
type Intensity = WorkoutFormValues['exercises'][number]['intensity']

type WorkoutFormInput = z.input<typeof workoutContentSchema>
type WorkoutFormValues = z.infer<typeof workoutContentSchema>

function createExercise(): WorkoutFormInput['exercises'][number] {
  return { id: crypto.randomUUID(), name: '', targetSets: 3, targetReps: 10 }
}

const defaultExercises: WorkoutFormInput['exercises'] = [createExercise()]

interface WorkoutContentFormProps {
  initialContent?: PlanContent
  submitLabel: string
  isSubmitting: boolean
  error: string | null
  onSubmit: (content: PlanContent) => void
  submitDisabled?: boolean
  onDirtyChange?: (dirty: boolean) => void
}

export function WorkoutContentForm({
  initialContent,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
  submitDisabled,
  onDirtyChange,
}: WorkoutContentFormProps): ReactElement {
  const parsedInitial = workoutContentSchema.safeParse(initialContent)
  const form = useForm<WorkoutFormInput, any, WorkoutFormValues>({
    resolver: zodResolver(workoutContentSchema),
    defaultValues: {
      exercises: parsedInitial.success ? parsedInitial.data.exercises : defaultExercises,
    },
  })
  const { control, handleSubmit, watch, setValue, formState } = form
  const { errors } = formState
  const { fields, append, remove, move } = useFieldArray({ control, name: 'exercises' })
  const watchedContent = useWatch({ control })
  const initialContentRef = useRef<unknown>(
    parsedInitial.success ? parsedInitial.data : { exercises: defaultExercises },
  )

  useEffect(() => {
    onDirtyChange?.(!isContentEqual(watchedContent, initialContentRef.current))
  }, [watchedContent, onDirtyChange])

  function handleIntensityChange(index: number, key: IntensityKey, raw: string) {
    const current = watch(`exercises.${index}.intensity`) as Intensity
    if (raw === '') {
      if (current && typeof current[key] === 'number') {
        const next = { ...current }
        delete next[key]
        setValue(`exercises.${index}.intensity`, Object.keys(next).length > 0 ? next : undefined, {
          shouldDirty: true,
        })
      }
      return
    }
    setValue(
      `exercises.${index}.intensity`,
      { ...(current ?? {}), [key]: Number(raw) },
      {
        shouldDirty: true,
      },
    )
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <SortableListEditor
          rows={fields}
          rowLabel={(index) => `Exercise ${index + 1}`}
          removeAriaLabel={(index) => `Remove exercise ${index + 1}`}
          onReorder={move}
          onRemove={remove}
          onAdd={() => append(createExercise())}
          addLabel="Add exercise"
          canRemove={() => fields.length > 1}
        >
          {(_, index) => (
            <div className="grid gap-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  id={`workout-exercise-${index}-name`}
                  label="Exercise name"
                  error={errors.exercises?.[index]?.name?.message}
                >
                  {(aria) => <Input {...aria} {...form.register(`exercises.${index}.name`)} />}
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    id={`workout-exercise-${index}-sets`}
                    label="Target sets"
                    error={errors.exercises?.[index]?.targetSets?.message}
                  >
                    {(aria) => (
                      <Input
                        {...aria}
                        type="number"
                        inputMode="numeric"
                        {...form.register(`exercises.${index}.targetSets`)}
                      />
                    )}
                  </FormField>
                  <FormField
                    id={`workout-exercise-${index}-reps`}
                    label="Target reps"
                    error={errors.exercises?.[index]?.targetReps?.message}
                  >
                    {(aria) => (
                      <Input
                        {...aria}
                        type="number"
                        inputMode="numeric"
                        {...form.register(`exercises.${index}.targetReps`)}
                      />
                    )}
                  </FormField>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TimeUnitInput
                  name={`exercises.${index}.restSeconds`}
                  id={`workout-exercise-${index}-rest`}
                  label="Rest interval"
                  error={errors.exercises?.[index]?.restSeconds?.message}
                />
                <FormField id={`workout-exercise-${index}-tempo`} label="Rep tempo">
                  {(aria) => (
                    <Input
                      {...aria}
                      placeholder="e.g. 3-1-1"
                      {...form.register(`exercises.${index}.tempo`)}
                    />
                  )}
                </FormField>
              </div>

              <div className="grid gap-3">
                <p className="text-sm font-medium">Intensity</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {INTENSITY_METHODS.map(({ key, label }) => (
                    <FormField
                      key={key}
                      id={`workout-exercise-${index}-intensity-${key}`}
                      label={label}
                      error={errors.exercises?.[index]?.intensity?.[key]?.message}
                    >
                      {(aria) => {
                        const intensity = watch(`exercises.${index}.intensity`) as Intensity
                        return (
                          <Input
                            {...aria}
                            type="number"
                            inputMode="decimal"
                            value={intensity?.[key] ?? ''}
                            onChange={(event) =>
                              handleIntensityChange(index, key, event.target.value)
                            }
                          />
                        )
                      }}
                    </FormField>
                  ))}
                </div>
              </div>

              <FormField id={`workout-exercise-${index}-notes`} label="Notes">
                {(aria) => <Input {...aria} {...form.register(`exercises.${index}.notes`)} />}
              </FormField>
            </div>
          )}
        </SortableListEditor>

        <PlanContentSubmit
          submitLabel={submitLabel}
          isSubmitting={isSubmitting}
          error={error}
          disabled={submitDisabled}
        />
      </form>
    </FormProvider>
  )
}
