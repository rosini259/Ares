import { useQuery } from '@tanstack/react-query'
import { getCurrentCoach } from '@/data/coach'
import { settingsKeys } from '@/lib/queryKeys'

export function useCoach() {
  return useQuery({
    queryKey: settingsKeys.coach(),
    queryFn: () => getCurrentCoach(),
  })
}
