import { useQuery } from '@tanstack/react-query'
import { getPlanTemplates } from '@/data/plans'
import { planKeys } from '@/lib/queryKeys'

export function usePlanTemplates(coachId: string) {
  return useQuery({
    queryKey: planKeys.templates(coachId),
    queryFn: () => getPlanTemplates(coachId),
  })
}
