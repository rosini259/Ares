import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteSubscriptionOffer } from '@/data/subscriptions'
import { subscriptionKeys } from '@/lib/queryKeys'

export interface DeleteSubscriptionOfferInput {
  offerId: string
  coachId: string
}

export function useDeleteSubscriptionOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ offerId }: DeleteSubscriptionOfferInput) =>
      Promise.resolve(deleteSubscriptionOffer(offerId)),
    onSuccess: (result, { coachId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.offers(coachId) })
    },
  })
}
