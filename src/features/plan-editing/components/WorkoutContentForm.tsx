import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect, useRef } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { SortableListEditor } from '@/features/plan-editing/components/SortableListEditor'
import type { PlanContent } from '@/data/types'
import { isContentEqual } from '@/lib/utils'
import { FormSubmitButton } from '@/components/shared/FormSubmitButton'
import { workoutContentSchema } from '@/lib/validation/plan'
import { WorkoutExerciseFields } from './WorkoutExerciseFields'
import {
  createExercise,
  WORKOUT_DEFAULT_EXERCISES,
  type WorkoutFormInput,
  type WorkoutFormValues,
} from './workoutFormModel'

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
  const form = useForm<WorkoutFormInput, unknown, WorkoutFormValues>({
    resolver: zodResolver(workoutContentSchema),
    defaultValues: {
      exercises: parsedInitial.success ? parsedInitial.data.exercises : WORKOUT_DEFAULT_EXERCISES,
    },
  })
  const { control, handleSubmit } = form
  const { fields, append, remove, move } = useFieldArray({ control, name: 'exercises' })
  const watchedContent = useWatch({ control })
  const initialContentRef = useRef<unknown>(
    parsedInitial.success ? parsedInitial.data : { exercises: WORKOUT_DEFAULT_EXERCISES },
  )

  useEffect(() => {
    onDirtyChange?.(!isContentEqual(watchedContent, initialContentRef.current))
  }, [watchedContent, onDirtyChange])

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
          {(_, index) => <WorkoutExerciseFields index={index} />}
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
