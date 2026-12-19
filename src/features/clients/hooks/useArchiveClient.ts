import { useMutation, useQueryClient } from '@tanstack/react-query'
import { archiveClient } from '@/data/clients'
import { activityLogKeys, clientKeys } from '@/lib/queryKeys'

export function useArchiveClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => Promise.resolve(archiveClient(id)),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() })
      queryClient.invalidateQueries({ queryKey: clientKeys.details() })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(id) })
    },
  })
}
