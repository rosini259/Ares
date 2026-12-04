import { useQuery } from '@tanstack/react-query'
import { getSubscriptionOffers } from '@/data/subscriptions'
import { subscriptionKeys } from '@/lib/queryKeys'

export function useSubscriptionOffers(coachId: string) {
  return useQuery({
    queryKey: subscriptionKeys.offers(coachId),
    queryFn: () => getSubscriptionOffers(coachId),
    enabled: coachId.length > 0,
  })
}
