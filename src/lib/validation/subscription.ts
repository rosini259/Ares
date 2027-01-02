import i18next from 'i18next'
import { z } from 'zod'

export const subscriptionOfferSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('validation:subscription.titleRequired') })
    .max(60, { error: () => i18next.t('validation:subscription.titleTooLong') }),
  durationDays: z
    .number()
    .int({ error: () => i18next.t('validation:subscription.durationMin') })
    .min(1, { error: () => i18next.t('validation:subscription.durationMin') })
    .max(3650, { error: () => i18next.t('validation:subscription.tooLong') }),
  price: z
    .number()
    .min(0, { error: () => i18next.t('validation:subscription.pricePositive') })
    .max(100000, { error: () => i18next.t('validation:subscription.tooHigh') }),
  description: z.string().optional(),
})

export type SubscriptionOfferValues = z.infer<typeof subscriptionOfferSchema>

export const subscriptionOfferDefaults: SubscriptionOfferValues = {
  title: '',
  durationDays: 30,
  price: 149,
  description: '',
}
