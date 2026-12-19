import { useMutation, useQueryClient } from '@tanstack/react-query'
import { syncCoachNotifications } from '@/data/toasts'
import { activityLogKeys, clientKeys, subscriptionKeys, toastKeys } from '@/lib/queryKeys'

export function useSyncCoachNotifications() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (coachId: string) => Promise.resolve(syncCoachNotifications(coachId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: toastKeys.all })
      queryClient.invalidateQueries({ queryKey: clientKeys.all })
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.all })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.all })
    },
  })
}
