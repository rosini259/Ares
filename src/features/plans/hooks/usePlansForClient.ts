import { useQuery } from '@tanstack/react-query'
import { getPlansForClient } from '@/data/plans'
import { planKeys } from '@/lib/queryKeys'

export function usePlansForClient(clientId: string) {
  return useQuery({
    queryKey: planKeys.forClient(clientId),
    queryFn: () => getPlansForClient(clientId),
  })
}
