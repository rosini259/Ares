import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createSubscriptionOffer } from '@/data/subscriptions'
import type { SubscriptionOffer } from '@/data/types'
import { subscriptionKeys } from '@/lib/queryKeys'

export interface CreateSubscriptionOfferInput {
  coachId: string
  title: string
  durationDays: number
  price: number
  description?: string
}

export function useCreateSubscriptionOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      coachId,
      title,
      durationDays,
      price,
      description,
    }: CreateSubscriptionOfferInput) =>
      Promise.resolve(
        createSubscriptionOffer(coachId, {
          title,
          durationDays,
          price,
          description,
        } as Omit<SubscriptionOffer, 'id' | 'coachId' | 'createdAt'>),
      ),
    onSuccess: (_data, { coachId }) => {
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.offers(coachId) })
    },
  })
}
