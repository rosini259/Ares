import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateSubscriptionOffer } from '@/data/subscriptions'
import type { SubscriptionOffer } from '@/data/types'
import { subscriptionKeys } from '@/lib/queryKeys'

export interface UpdateSubscriptionOfferInput {
  offerId: string
  coachId: string
  title: string
  durationDays: number
  price: number
  description?: string
}

export function useUpdateSubscriptionOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      offerId,
      title,
      durationDays,
      price,
      description,
    }: UpdateSubscriptionOfferInput) =>
      Promise.resolve(
        updateSubscriptionOffer(offerId, { title, durationDays, price, description } as Partial<
          Omit<SubscriptionOffer, 'id' | 'coachId' | 'createdAt'>
        >),
      ),
    onSuccess: (result, { coachId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.offers(coachId) })
    },
  })
}
