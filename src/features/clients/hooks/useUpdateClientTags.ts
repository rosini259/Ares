import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateClientTags } from '@/data/clients'
import { activityLogKeys, clientKeys } from '@/lib/queryKeys'

export interface UpdateClientTagsInput {
  clientId: string
  tags: string[]
}

export function useUpdateClientTags() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId, tags }: UpdateClientTagsInput) =>
      Promise.resolve(updateClientTags(clientId, tags)),
    onSuccess: (result, { clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) })
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() })
      queryClient.invalidateQueries({ queryKey: clientKeys.tags(result.data.coachId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
