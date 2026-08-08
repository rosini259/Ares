import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/data/clients'
import { clientKeys } from '@/lib/queryKeys'

type CreateClientInput = Parameters<typeof createClient>[0]

export function useCreateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateClientInput) => Promise.resolve(createClient(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.all })
    },
  })
}
