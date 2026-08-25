import { useQuery } from '@tanstack/react-query'
import { getAllCheckIns } from '@/data/checkIns'
import { checkInKeys } from '@/lib/queryKeys'

export function useAllCheckIns(coachId: string) {
  return useQuery({
    queryKey: checkInKeys.inbox(coachId),
    queryFn: () => getAllCheckIns(coachId),
  })
}
