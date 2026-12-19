import { useQuery } from '@tanstack/react-query'
import { getActivityLog } from '@/data/activityLog'
import { activityLogKeys } from '@/lib/queryKeys'

export function useActivityLog(clientId: string) {
  return useQuery({
    queryKey: activityLogKeys.forClient(clientId),
    queryFn: () => getActivityLog(clientId),
  })
}
