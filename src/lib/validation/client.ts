import i18next from 'i18next'
import { z } from 'zod'

export const clientFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:client.nameRequired') }),
  phone: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:client.phoneRequired') }),
  email: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:client.emailRequired') })
    .pipe(z.email({ error: () => i18next.t('validation:client.emailInvalid') })),
  intakeNotes: z.string().trim().optional(),
  tags: z.array(z.string().trim().min(1)),
})

export type ClientFormValues = z.infer<typeof clientFormSchema>
