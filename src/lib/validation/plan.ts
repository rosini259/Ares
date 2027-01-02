import i18next from 'i18next'
import { z } from 'zod'

import { formatDecimal } from '@/i18n/format'
import { startOfToday } from '@/lib/utils'

const t = (key: string, options: Record<string, unknown> = {}): string =>
  i18next.t(`validation:${key}`, options)

const optionalPositiveInt = z
  .union([z.string(), z.number(), z.null()])
  .transform((value) => (value === '' || value === null ? undefined : Number(value)))
  .pipe(
    z
      .number()
      .int({ error: () => t('plan.atLeastOne') })
      .min(1, { error: () => t('plan.atLeastOne') })
      .optional(),
  )
  .optional()

const exerciseNameSchema = z
  .string()
  .trim()
  .min(1, { error: () => t('plan.exerciseNameRequired') })

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))

const optionalNotes = optionalText

const macroTarget = (labelKey: string) =>
  z.coerce
    .number()
    .int({ error: () => t('plan.macroWhole', { label: t(`labels.${labelKey}`) }) })
    .min(0, { error: () => t('plan.macroMin', { label: t(`labels.${labelKey}`) }) })

const targetMacrosSchema = z.object({
  protein: macroTarget('proteinCap'),
  carbs: macroTarget('carbsCap'),
  fat: macroTarget('fatCap'),
})

const workoutIntensitySchema = z.object({
  rpe: optionalPositiveInt,
  rir: optionalPositiveInt,
  percentage1rm: optionalPositiveInt,
})

export const workoutContentSchema = z.object({
  exercises: z
    .array(
      z.object({
        id: z.string().min(1, { error: () => t('plan.exerciseIdMissing') }),
        name: exerciseNameSchema,
        targetSets: z.coerce
          .number()
          .int({ error: () => t('plan.setsMin') })
          .min(1, { error: () => t('plan.setsMin') }),
        targetReps: z.coerce
          .number()
          .int({ error: () => t('plan.repsMin') })
          .min(1, { error: () => t('plan.repsMin') }),
        restSeconds: optionalPositiveInt,
        intensity: workoutIntensitySchema.optional(),
        tempo: optionalText.optional(),
        notes: optionalNotes.optional(),
      }),
    )
    .min(1, { error: () => t('plan.addExercise') }),
})

export const mealSchema = z.object({
  id: z.string().min(1, { error: () => t('plan.mealIdMissing') }),
  name: z
    .string()
    .trim()
    .min(1, { error: () => t('plan.mealNameRequired') }),
  items: z
    .array(
      z
        .string()
        .trim()
        .min(1, { error: () => t('plan.itemBlank') }),
    )
    .min(1, { error: () => t('plan.addFoodItem') }),
  targetCalories: z.coerce
    .number()
    .int({ error: () => t('plan.caloriesWhole') })
    .min(0, { error: () => t('plan.caloriesMinZero') }),

  targetMacros: targetMacrosSchema,
  time: optionalText.optional(),
})

export const nutritionContentSchema = z
  .object({
    targetCalories: z.coerce
      .number()
      .int({ error: () => t('plan.caloriesWhole') })
      .min(1, { error: () => t('plan.caloriesMinOne') }),
    targetMacros: targetMacrosSchema,
    targetWater: z.coerce.number().min(0, { error: () => t('plan.waterMin') }),
    meals: z.array(mealSchema).min(1, { error: () => t('plan.addMeal') }),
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
          message: t('plan.mealSumMismatch', {
            label: t(`labels.${check.label}`),
            sum: formatDecimal(check.sum),
            target: formatDecimal(check.target),
          }),
        })
      }
    }
  })

const cardioExerciseSchema = z
  .object({
    id: z.string().min(1, { error: () => t('plan.exerciseIdMissing') }),
    name: exerciseNameSchema,
    reps: optionalPositiveInt,
    durationSeconds: optionalPositiveInt,
    sets: z.coerce
      .number()
      .int({ error: () => t('plan.setsMin') })
      .min(1, { error: () => t('plan.setsMin') }),
    targetCalories: optionalPositiveInt,
    notes: optionalNotes.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.reps === undefined && data.durationSeconds === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['reps'],
        message: t('plan.enterRepsOrDuration'),
      })
    }
  })

export const cardioContentSchema = z.object({
  exercises: z.array(cardioExerciseSchema).min(1, { error: () => t('plan.addExercise') }),
})

export const planTitleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: () => t('plan.titleRequired') }),
})

export type PlanTitleValues = z.infer<typeof planTitleSchema>

export const assignPlanSchema = z.object({
  clientId: z.string().min(1, { error: () => t('plan.selectClient') }),
  checkpointDate: z
    .string()
    .min(1, { error: () => t('plan.checkpointRequired') })
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: () => t('plan.dateFormat') })
    .refine((value) => new Date(`${value}T00:00:00`) >= startOfToday(), {
      error: () => t('plan.checkpointPast'),
    }),
  checkInFrequency: z.enum(['daily', 'weekly', 'monthly'], {
    error: () => t('plan.selectFrequency'),
  }),
})

export type AssignPlanValues = z.infer<typeof assignPlanSchema>
