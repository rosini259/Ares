import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePlan } from '@/data/plans'
import type { PlanContent } from '@/data/types'
import { activityLogKeys, planKeys, progressKeys } from '@/lib/queryKeys'

export interface UpdatePlanInput {
  planId: string
  clientId: string | null
  coachId: string
  title: string
  subType: string | null
  subSubType: string | null
  tags: string[]
  content: PlanContent
}

export function useUpdatePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ planId, title, subType, subSubType, tags, content }: UpdatePlanInput) =>
      Promise.resolve(updatePlan(planId, title, subType, subSubType, tags, content)),
    onSuccess: (result, { planId, clientId, coachId }) => {
      if (!result.success) {
        return
      }
      queryClient.invalidateQueries({ queryKey: planKeys.detail(planId) })
      queryClient.invalidateQueries({ queryKey: planKeys.templates(coachId) })
      queryClient.invalidateQueries({ queryKey: planKeys.forClient(clientId ?? '') })
      queryClient.invalidateQueries({ queryKey: planKeys.forCoach(coachId) })
      queryClient.invalidateQueries({ queryKey: progressKeys.all })
      if (clientId) {
        queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
      }
    },
  })
}
