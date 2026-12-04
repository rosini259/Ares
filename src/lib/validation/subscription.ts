import { z } from 'zod'

export const subscriptionOfferSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(60, 'Title is too long'),
  durationDays: z.number().int().min(1, 'Duration must be at least 1 day').max(3650, 'Too long'),
  price: z.number().min(0, 'Price must be positive').max(100000, 'Too high'),
  description: z.string().optional(),
})

export type SubscriptionOfferValues = z.infer<typeof subscriptionOfferSchema>

export const subscriptionOfferDefaults: SubscriptionOfferValues = {
  title: '',
  durationDays: 30,
  price: 149,
  description: '',
}
