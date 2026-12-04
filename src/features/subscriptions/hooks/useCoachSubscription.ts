import { useQuery } from '@tanstack/react-query'
import { getCoachSubscription } from '@/data/subscriptions'
import { subscriptionKeys } from '@/lib/queryKeys'

export function useCoachSubscription(coachId: string) {
  return useQuery({
    queryKey: subscriptionKeys.coach(coachId),
    queryFn: () => getCoachSubscription(coachId),
    enabled: coachId.length > 0,
  })
}
