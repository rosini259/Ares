import type { ReactElement } from 'react'
import { useFormContext } from 'react-hook-form'
import { FormField } from '@/components/shared/FormField'
import { TimeUnitInput } from '@/components/shared/TimeUnitInput'
import { Input } from '@/components/ui/input'
import { INTENSITY_METHODS, type IntensityKey, type WorkoutFormInput } from './workoutFormModel'

interface WorkoutExerciseFieldsProps {
  index: number
}

export function WorkoutExerciseFields({ index }: WorkoutExerciseFieldsProps): ReactElement {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<WorkoutFormInput>()

  function handleIntensityChange(key: IntensityKey, raw: string): void {
    const current = watch('exercises')[index]?.intensity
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
      { shouldDirty: true },
    )
  }

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField
          id={`workout-exercise-${index}-name`}
          label="Exercise name"
          error={errors.exercises?.[index]?.name?.message}
        >
          {(aria) => <Input {...aria} {...register(`exercises.${index}.name`)} />}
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
                {...register(`exercises.${index}.targetSets`)}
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
                {...register(`exercises.${index}.targetReps`)}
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
            <Input {...aria} placeholder="e.g. 3-1-1" {...register(`exercises.${index}.tempo`)} />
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
                const intensity = watch('exercises')[index]?.intensity
                return (
                  <Input
                    {...aria}
                    type="number"
                    inputMode="decimal"
                    value={intensity?.[key] ?? ''}
                    onChange={(event) => handleIntensityChange(key, event.target.value)}
                  />
                )
              }}
            </FormField>
          ))}
        </div>
      </div>

      <FormField id={`workout-exercise-${index}-notes`} label="Notes">
        {(aria) => <Input {...aria} {...register(`exercises.${index}.notes`)} />}
      </FormField>
    </div>
  )
}
