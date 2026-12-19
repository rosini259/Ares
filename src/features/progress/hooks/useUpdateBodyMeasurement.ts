import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateBodyMeasurement } from '@/data/progress'
import { activityLogKeys, progressKeys } from '@/lib/queryKeys'
import type { BodyMeasurement } from '@/data/types'

export interface UpdateBodyMeasurementInput {
  id: string
  clientId: string
  data: Omit<BodyMeasurement, 'id' | 'clientId'>
}

export function useUpdateBodyMeasurement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: UpdateBodyMeasurementInput) =>
      Promise.resolve(updateBodyMeasurement(id, data)),
    onSuccess: (result, { clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: progressKeys.measurements(clientId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
