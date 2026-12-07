import { z } from 'zod'

export const progressPhotoFormSchema = z.object({
  imageUrl: z.string().trim().min(1, 'Image is required'),
  date: z
    .string()
    .trim()
    .min(1, 'Date is required')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  notes: z
    .string()
    .trim()
    .transform((value) => (value === '' ? undefined : value))
    .optional(),
  noteVisibleToClient: z.boolean().optional().default(false),
})

export type ProgressPhotoFormValues = z.infer<typeof progressPhotoFormSchema>
export type ProgressPhotoFormInput = z.input<typeof progressPhotoFormSchema>

const requiredPositiveNumber = z
  .union([z.string(), z.number()])
  .transform((value) => (value === '' ? Number.NaN : Number(value)))
  .pipe(z.number({ error: 'Required' }).min(0, 'Must be 0 or more'))

export const bodyMeasurementFormSchema = z.object({
  date: z
    .string()
    .trim()
    .min(1, 'Date is required')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  waist: requiredPositiveNumber,
  chest: requiredPositiveNumber,
  hips: requiredPositiveNumber,
  arms: requiredPositiveNumber,
  thighs: requiredPositiveNumber,
  notes: z
    .string()
    .trim()
    .transform((value) => (value === '' ? undefined : value))
    .optional(),
  noteVisibleToClient: z.boolean().optional().default(false),
})

export type BodyMeasurementFormValues = z.infer<typeof bodyMeasurementFormSchema>
export type BodyMeasurementFormInput = z.input<typeof bodyMeasurementFormSchema>
