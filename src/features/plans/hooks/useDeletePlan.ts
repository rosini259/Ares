import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deletePlan } from '@/data/plans'
import { activityLogKeys, checkInKeys, planKeys, progressKeys } from '@/lib/queryKeys'

export interface DeletePlanInput {
  planId: string
  clientId: string | null
  coachId: string
}

export function useDeletePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ planId }: DeletePlanInput) => Promise.resolve(deletePlan(planId)),
    onSuccess: (result, { planId, clientId, coachId }) => {
      if (!result.success) {
        return
      }
      queryClient.invalidateQueries({ queryKey: planKeys.templates(coachId) })
      queryClient.invalidateQueries({ queryKey: planKeys.forClient(clientId ?? '') })
      queryClient.invalidateQueries({ queryKey: planKeys.forCoach(coachId) })
      queryClient.invalidateQueries({ queryKey: planKeys.detail(planId) })
      queryClient.invalidateQueries({ queryKey: progressKeys.all })
      if (clientId) {
        queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
        queryClient.invalidateQueries({ queryKey: checkInKeys.forClient(clientId) })
        queryClient.invalidateQueries({ queryKey: checkInKeys.inbox(coachId) })
      }
    },
  })
}
