import i18next from 'i18next'
import { z } from 'zod'

export const coachProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:coach.nameRequired') })
    .max(80, { error: () => i18next.t('validation:coach.nameTooLong') }),
  email: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:coach.emailRequired') })
    .pipe(z.email({ error: () => i18next.t('validation:coach.emailInvalid') })),
  bio: z
    .string()
    .trim()
    .max(500, { error: () => i18next.t('validation:coach.bioTooLong') })
    .optional(),
  photoUrl: z.string().optional(),
})

export type CoachProfileValues = z.infer<typeof coachProfileSchema>

export const BIO_MAX_LENGTH = 500
