import { useMutation, useQueryClient } from '@tanstack/react-query'
import { assignPlanToClient } from '@/data/plans'
import type { CheckInFrequency } from '@/data/types'
import { activityLogKeys, clientKeys, planKeys, progressKeys } from '@/lib/queryKeys'

export interface AssignPlanToClientInput {
  planId: string
  clientId: string
  checkpointDate: string
  checkInFrequency: CheckInFrequency
}

export function useAssignPlanToClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ planId, clientId, checkpointDate, checkInFrequency }: AssignPlanToClientInput) =>
      Promise.resolve(assignPlanToClient(planId, clientId, checkpointDate, checkInFrequency)),
    onSuccess: (result) => {
      if (!result.success) {
        return
      }
      queryClient.invalidateQueries({ queryKey: planKeys.forClient(result.data.clientId ?? '') })
      queryClient.invalidateQueries({ queryKey: planKeys.forCoach(result.data.coachId) })
      queryClient.invalidateQueries({ queryKey: clientKeys.all })
      queryClient.invalidateQueries({ queryKey: progressKeys.all })
      if (result.data.clientId) {
        queryClient.invalidateQueries({
          queryKey: activityLogKeys.forClient(result.data.clientId),
        })
      }
    },
  })
}
