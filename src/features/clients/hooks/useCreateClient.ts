import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/data/clients'
import { activityLogKeys, clientKeys } from '@/lib/queryKeys'

type CreateClientInput = Parameters<typeof createClient>[0]

export function useCreateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateClientInput) => Promise.resolve(createClient(data)),
    onSuccess: (client) => {
      queryClient.invalidateQueries({ queryKey: clientKeys.all })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(client.id) })
    },
  })
}
