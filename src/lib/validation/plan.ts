import { z } from 'zod'

const optionalPositiveInt = z.preprocess(
  (value) => (value === '' || value == null ? undefined : value),
  z.coerce.number().int().min(1, 'Must be at least 1').optional(),
)

const optionalPositiveNumber = z.preprocess(
  (value) => (value === '' || value == null ? undefined : value),
  z.coerce.number().min(1, 'Must be at least 1').optional(),
)

const exerciseNameSchema = z.string().trim().min(1, 'Exercise name is required')

const optionalNotes = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))

const workoutIntensitySchema = z.object({
  rpe: optionalPositiveNumber,
  rir: optionalPositiveNumber,
  percentage1rm: optionalPositiveNumber,
})

export const workoutContentSchema = z.object({
  exercises: z
    .array(
      z.object({
        id: z.string().min(1, 'Exercise id is missing'),
        name: exerciseNameSchema,
        targetSets: z.coerce.number().int().min(1, 'Sets must be at least 1'),
        targetReps: z.coerce.number().int().min(1, 'Reps must be at least 1'),
        restSeconds: optionalPositiveInt,
        intensity: workoutIntensitySchema.optional(),
        tempo: z
          .string()
          .trim()
          .transform((value) => (value === '' ? undefined : value))
          .optional(),
        notes: optionalNotes.optional(),
      }),
    )
    .min(1, 'Add at least one exercise'),
})

export const mealSchema = z.object({
  id: z.string().min(1, 'Meal id is missing'),
  name: z.string().trim().min(1, 'Meal name is required'),
  items: z
    .array(z.string().trim().min(1, 'Item cannot be blank'))
    .min(1, 'Add at least one food item'),
  targetCalories: z.coerce.number().min(0, 'Calories must be 0 or more'),
  targetMacros: z.object({
    protein: z.coerce.number().min(0, 'Protein must be 0 or more'),
    carbs: z.coerce.number().min(0, 'Carbs must be 0 or more'),
    fat: z.coerce.number().min(0, 'Fat must be 0 or more'),
  }),
  time: z
    .string()
    .trim()
    .transform((value) => (value === '' ? undefined : value))
    .optional(),
})

export const nutritionContentSchema = z
  .object({
    targetCalories: z.coerce.number().min(1, 'Calories must be at least 1'),
    targetMacros: z.object({
      protein: z.coerce.number().min(0, 'Protein must be 0 or more'),
      carbs: z.coerce.number().min(0, 'Carbs must be 0 or more'),
      fat: z.coerce.number().min(0, 'Fat must be 0 or more'),
    }),
    targetWater: z.coerce.number().min(0, 'Water must be 0 or more'),
    meals: z.array(mealSchema).min(1, 'Add at least one meal'),
    notes: optionalNotes.optional(),
  })
  .superRefine((data, ctx) => {
    const mealSums = data.meals.reduce(
      (totals, meal) => ({
        calories: totals.calories + meal.targetCalories,
        protein: totals.protein + meal.targetMacros.protein,
        carbs: totals.carbs + meal.targetMacros.carbs,
        fat: totals.fat + meal.targetMacros.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    )

    const checks = [
      {
        label: 'calories',
        sum: mealSums.calories,
        target: data.targetCalories,
        path: 'targetCalories' as const,
      },
      {
        label: 'protein',
        sum: mealSums.protein,
        target: data.targetMacros.protein,
        path: 'targetMacros.protein' as const,
      },
      {
        label: 'carbs',
        sum: mealSums.carbs,
        target: data.targetMacros.carbs,
        path: 'targetMacros.carbs' as const,
      },
      {
        label: 'fat',
        sum: mealSums.fat,
        target: data.targetMacros.fat,
        path: 'targetMacros.fat' as const,
      },
    ]

    for (const check of checks) {
      if (check.sum !== check.target) {
        ctx.addIssue({
          code: 'custom',
          path: [check.path],
          message: `Meal ${check.label} (${check.sum}) must equal target (${check.target})`,
        })
      }
    }
  })

const cardioExerciseSchema = z
  .object({
    id: z.string().min(1, 'Exercise id is missing'),
    name: exerciseNameSchema,
    reps: optionalPositiveInt,
    durationSeconds: optionalPositiveInt,
    sets: z.coerce.number().int().min(1, 'Sets must be at least 1'),
    targetCalories: optionalPositiveNumber,
    notes: optionalNotes.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.reps === undefined && data.durationSeconds === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['reps'],
        message: 'Enter reps or a duration',
      })
    }
  })

export const cardioContentSchema = z.object({
  exercises: z.array(cardioExerciseSchema).min(1, 'Add at least one exercise'),
})

export const planTitleSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
})

export type PlanTitleValues = z.infer<typeof planTitleSchema>

export const assignPlanSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  checkpointDate: z
    .string()
    .min(1, 'Checkpoint date is required')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
    .refine((value) => new Date(`${value}T00:00:00`) >= startOfToday(), {
      message: 'Checkpoint date cannot be in the past',
    }),
  checkInFrequency: z.enum(['daily', 'weekly', 'monthly'], {
    message: 'Select a check-in frequency',
  }),
})

function startOfToday(): Date {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

export type AssignPlanValues = z.infer<typeof assignPlanSchema>
