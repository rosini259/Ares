import { useMutation, useQueryClient } from '@tanstack/react-query'
import { assignSubscriptionOfferToClient } from '@/data/subscriptions'
import { activityLogKeys, clientKeys, subscriptionKeys, toastKeys } from '@/lib/queryKeys'

export interface AssignSubscriptionOfferInput {
  offerId: string
  clientId: string
  coachId: string
}

export function useAssignSubscriptionOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ offerId, clientId }: AssignSubscriptionOfferInput) =>
      Promise.resolve(assignSubscriptionOfferToClient(offerId, clientId)),
    onSuccess: (result, { coachId, clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.offers(coachId) })
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.package(clientId) })
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) })
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() })
      queryClient.invalidateQueries({ queryKey: toastKeys.all })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
