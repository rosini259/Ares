import { useQuery } from '@tanstack/react-query'
import { getBodyMeasurements } from '@/data/progress'
import { progressKeys } from '@/lib/queryKeys'

export function useBodyMeasurements(clientId: string) {
  return useQuery({
    queryKey: progressKeys.measurements(clientId),
    queryFn: () => getBodyMeasurements(clientId),
  })
}
