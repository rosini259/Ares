import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createSubscriptionOffer } from '@/data/subscriptions'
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
        }),
      ),
    onSuccess: (_data, { coachId }) => {
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.offers(coachId) })
    },
  })
}
