import { useQuery } from '@tanstack/react-query'
import { getCheckIns } from '@/data/checkIns'
import { checkInKeys } from '@/lib/queryKeys'

export function useCheckIns(clientId: string, planId?: string) {
  return useQuery({
    queryKey: checkInKeys.forClient(clientId, planId),
    queryFn: () => getCheckIns(clientId, planId),
  })
}
