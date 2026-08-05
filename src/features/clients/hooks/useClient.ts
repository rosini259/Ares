import { useQuery } from '@tanstack/react-query'
import { getClientById } from '@/data/clients'
import { clientKeys } from '@/lib/queryKeys'

export function useClient(clientId: string) {
  return useQuery({
    queryKey: clientKeys.detail(clientId),
    queryFn: () => getClientById(clientId),
  })
}
