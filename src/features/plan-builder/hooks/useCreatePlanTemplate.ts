import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPlanTemplate } from '@/data/plans'
import type { PlanContent, PlanType } from '@/data/types'
import { planKeys } from '@/lib/queryKeys'

export interface CreatePlanTemplateInput {
  coachId: string
  type: PlanType
  title: string
  subType: string | null
  subSubType: string | null
  tags: string[]
  content: PlanContent
}

export function useCreatePlanTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      coachId,
      type,
      title,
      subType,
      subSubType,
      tags,
      content,
    }: CreatePlanTemplateInput) =>
      Promise.resolve(createPlanTemplate(coachId, type, title, subType, subSubType, tags, content)),
    onSuccess: (template) => {
      queryClient.invalidateQueries({ queryKey: planKeys.templates(template.coachId) })
      queryClient.invalidateQueries({ queryKey: planKeys.forCoach(template.coachId) })
    },
  })
}
