import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteBodyMeasurement } from '@/data/progress'
import { activityLogKeys, progressKeys } from '@/lib/queryKeys'

export function useDeleteBodyMeasurement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string; clientId: string }) =>
      Promise.resolve(deleteBodyMeasurement(id)),
    onSuccess: (result, { clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: progressKeys.measurements(clientId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
