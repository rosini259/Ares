import i18next from 'i18next'
import { z } from 'zod'

const dateField = z
  .string()
  .trim()
  .min(1, { error: () => i18next.t('validation:progress.dateRequired') })
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: () => i18next.t('validation:progress.dateFormat') })

const optionalNotesField = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))
  .optional()

const noteVisibleToClientField = z.boolean().optional().default(false)

export const progressPhotoFormSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:progress.imageRequired') }),
  date: dateField,
  notes: optionalNotesField,
  noteVisibleToClient: noteVisibleToClientField,
})

export type ProgressPhotoFormValues = z.infer<typeof progressPhotoFormSchema>
export type ProgressPhotoFormInput = z.input<typeof progressPhotoFormSchema>

const requiredPositiveNumber = z
  .union([z.string(), z.number()])
  .transform((value) => (value === '' ? Number.NaN : Number(value)))
  .pipe(
    z
      .number({ error: () => i18next.t('validation:progress.required') })
      .min(0, { error: () => i18next.t('validation:progress.minZero') }),
  )

export const bodyMeasurementFormSchema = z.object({
  date: dateField,
  waist: requiredPositiveNumber,
  chest: requiredPositiveNumber,
  hips: requiredPositiveNumber,
  arms: requiredPositiveNumber,
  thighs: requiredPositiveNumber,
  notes: optionalNotesField,
  noteVisibleToClient: noteVisibleToClientField,
})

export type BodyMeasurementFormValues = z.infer<typeof bodyMeasurementFormSchema>
export type BodyMeasurementFormInput = z.input<typeof bodyMeasurementFormSchema>
