import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateClientNotes } from '@/data/clients'
import { activityLogKeys, clientKeys } from '@/lib/queryKeys'

export interface UpdateClientNotesInput {
  clientId: string
  notes: string
}

export function useUpdateClientNotes() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId, notes }: UpdateClientNotesInput) =>
      Promise.resolve(updateClientNotes(clientId, notes)),
    onSuccess: (result, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: clientKeys.details() })
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) })
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
      }
    },
  })
}
