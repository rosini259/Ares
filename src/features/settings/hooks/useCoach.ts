import { useQuery } from '@tanstack/react-query'
import { getCurrentCoach } from '@/data/coach'
import { coachKeys } from '@/lib/queryKeys'

export function useCoach() {
  return useQuery({
    queryKey: coachKeys.current(),
    queryFn: () => getCurrentCoach(),
  })
}
