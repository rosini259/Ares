import { useQuery } from '@tanstack/react-query'
import { getPlansForCoach } from '@/data/plans'
import { planKeys } from '@/lib/queryKeys'

export function usePlansForCoach(coachId: string) {
  return useQuery({
    queryKey: planKeys.forCoach(coachId),
    queryFn: () => Promise.resolve(getPlansForCoach(coachId)),
  })
}
