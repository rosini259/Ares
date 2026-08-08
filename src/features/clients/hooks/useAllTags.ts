import { useQuery } from '@tanstack/react-query'
import { getAllTags } from '@/data/clients'
import { clientKeys } from '@/lib/queryKeys'

export function useAllTags(coachId: string) {
  return useQuery({
    queryKey: clientKeys.tags(coachId),
    queryFn: () => getAllTags(coachId),
  })
}
