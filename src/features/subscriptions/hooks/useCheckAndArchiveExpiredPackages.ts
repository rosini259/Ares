import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checkAndArchiveExpiredPackages } from '@/data/subscriptions'
import { clientKeys, subscriptionKeys, toastKeys } from '@/lib/queryKeys'

export function useCheckAndArchiveExpiredPackages() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (coachId: string) => Promise.resolve(checkAndArchiveExpiredPackages(coachId)),
    onSuccess: (archivedClients) => {
      if (archivedClients.length === 0) return
      queryClient.invalidateQueries({ queryKey: clientKeys.all })
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.all })
      queryClient.invalidateQueries({ queryKey: toastKeys.all })
    },
  })
}
