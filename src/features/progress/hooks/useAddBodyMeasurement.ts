import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addBodyMeasurement } from '@/data/progress'
import { activityLogKeys, progressKeys } from '@/lib/queryKeys'
import type { BodyMeasurement } from '@/data/types'

export interface AddBodyMeasurementInput {
  clientId: string
  data: Omit<BodyMeasurement, 'id' | 'clientId'>
}

export function useAddBodyMeasurement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId, data }: AddBodyMeasurementInput) =>
      Promise.resolve(addBodyMeasurement(clientId, data)),
    onSuccess: (_data, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: progressKeys.measurements(clientId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
