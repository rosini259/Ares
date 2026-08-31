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

const optionalPositiveNumber = z.preprocess(
  (value) => (value === '' || value == null ? undefined : value),
  z.coerce.number().min(0, 'Must be 0 or more').optional(),
)

export const bodyMeasurementFormSchema = z
  .object({
    date: z
      .string()
      .trim()
      .min(1, 'Date is required')
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
    waist: optionalPositiveNumber,
    chest: optionalPositiveNumber,
    hips: optionalPositiveNumber,
    arms: optionalPositiveNumber,
    thighs: optionalPositiveNumber,
    notes: z
      .string()
      .trim()
      .transform((value) => (value === '' ? undefined : value))
      .optional(),
    noteVisibleToClient: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    const hasMeasurement =
      data.waist !== undefined ||
      data.chest !== undefined ||
      data.hips !== undefined ||
      data.arms !== undefined ||
      data.thighs !== undefined
    if (!hasMeasurement) {
      ctx.addIssue({
        code: 'custom',
        path: ['waist'],
        message: 'Enter at least one measurement',
      })
    }
  })

export type BodyMeasurementFormValues = z.infer<typeof bodyMeasurementFormSchema>
export type BodyMeasurementFormInput = z.input<typeof bodyMeasurementFormSchema>
