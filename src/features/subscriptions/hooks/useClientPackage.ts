import { useQuery } from '@tanstack/react-query'
import { getClientPackage } from '@/data/subscriptions'
import { subscriptionKeys } from '@/lib/queryKeys'

export function useClientPackage(clientId: string) {
  return useQuery({
    queryKey: subscriptionKeys.package(clientId),
    queryFn: () => getClientPackage(clientId),
    enabled: clientId.length > 0,
  })
}
