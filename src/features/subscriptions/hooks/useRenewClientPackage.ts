import { useMutation, useQueryClient } from '@tanstack/react-query'
import { renewClientPackage } from '@/data/subscriptions'
import { activityLogKeys, clientKeys, subscriptionKeys, toastKeys } from '@/lib/queryKeys'

export interface RenewClientPackageInput {
  clientId: string
  newExpiryDate: string
}

export function useRenewClientPackage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId, newExpiryDate }: RenewClientPackageInput) =>
      Promise.resolve(renewClientPackage(clientId, newExpiryDate)),
    onSuccess: (result, { clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.package(clientId) })
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) })
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() })
      queryClient.invalidateQueries({ queryKey: toastKeys.all })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
