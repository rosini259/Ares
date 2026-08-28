import { useQuery } from '@tanstack/react-query'
import { getProgressPhotos } from '@/data/progress'
import { progressKeys } from '@/lib/queryKeys'

export function useProgressPhotos(clientId: string) {
  return useQuery({
    queryKey: progressKeys.photos(clientId),
    queryFn: () => getProgressPhotos(clientId),
  })
}
