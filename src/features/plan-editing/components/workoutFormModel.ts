import { z } from 'zod'
import { workoutContentSchema } from '@/lib/validation/plan'

export const INTENSITY_METHODS = [{ key: 'rpe' }, { key: 'rir' }, { key: 'percentage1rm' }] as const

export type IntensityKey = (typeof INTENSITY_METHODS)[number]['key']

export type WorkoutFormInput = z.input<typeof workoutContentSchema>
export type WorkoutFormValues = z.infer<typeof workoutContentSchema>

export function createExercise(): WorkoutFormInput['exercises'][number] {
  return { id: crypto.randomUUID(), name: '', targetSets: 3, targetReps: 10 }
}

export const WORKOUT_DEFAULT_EXERCISES: WorkoutFormInput['exercises'] = [createExercise()]
