import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateBodyMeasurement } from '@/data/progress'
import { progressKeys } from '@/lib/queryKeys'
import type { BodyMeasurement } from '@/data/types'

export interface UpdateBodyMeasurementInput {
  id: string
  clientId: string
  data: Omit<BodyMeasurement, 'id' | 'clientId'>
}

export function useUpdateBodyMeasurement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: UpdateBodyMeasurementInput) => {
      const result = updateBodyMeasurement(id, data)
      if (!result.success) {
        throw new Error(result.reason)
      }
      return result.data
    },
    onSuccess: (_data, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: progressKeys.measurements(clientId) })
    },
  })
}
