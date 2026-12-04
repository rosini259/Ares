import { useQuery } from '@tanstack/react-query'
import { getActiveToasts } from '@/data/toasts'
import { toastKeys } from '@/lib/queryKeys'

export function useActiveToasts(coachId: string) {
  return useQuery({
    queryKey: toastKeys.active(coachId),
    queryFn: () => getActiveToasts(coachId),
    enabled: coachId.length > 0,
  })
}
