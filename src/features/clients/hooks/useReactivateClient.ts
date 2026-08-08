import { useMutation, useQueryClient } from '@tanstack/react-query'
import { reactivateClient } from '@/data/clients'
import { clientKeys } from '@/lib/queryKeys'

export function useReactivateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => Promise.resolve(reactivateClient(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() })
      queryClient.invalidateQueries({ queryKey: clientKeys.details() })
    },
  })
}
