import { useQuery } from '@tanstack/react-query'
import { getNotifications } from '@/data/toasts'
import { toastKeys } from '@/lib/queryKeys'

export function useNotifications(coachId: string) {
  return useQuery({
    queryKey: toastKeys.notifications(coachId),
    queryFn: () => getNotifications(coachId),
    enabled: coachId.length > 0,
    structuralSharing: false,
  })
}
