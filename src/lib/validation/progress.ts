import { z } from 'zod'

const dateField = z
  .string()
  .trim()
  .min(1, 'Date is required')
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')

const optionalNotesField = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))
  .optional()

const noteVisibleToClientField = z.boolean().optional().default(false)

export const progressPhotoFormSchema = z.object({
  imageUrl: z.string().trim().min(1, 'Image is required'),
  date: dateField,
  notes: optionalNotesField,
  noteVisibleToClient: noteVisibleToClientField,
})

export type ProgressPhotoFormValues = z.infer<typeof progressPhotoFormSchema>
export type ProgressPhotoFormInput = z.input<typeof progressPhotoFormSchema>

const requiredPositiveNumber = z
  .union([z.string(), z.number()])
  .transform((value) => (value === '' ? Number.NaN : Number(value)))
  .pipe(z.number({ error: 'Required' }).min(0, 'Must be 0 or more'))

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
