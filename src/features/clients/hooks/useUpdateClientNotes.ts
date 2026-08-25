import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateClientNotes } from '@/data/clients'
import { clientKeys } from '@/lib/queryKeys'

export interface UpdateClientNotesInput {
  clientId: string
  notes: string
}

export function useUpdateClientNotes() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId, notes }: UpdateClientNotesInput) =>
      Promise.resolve(updateClientNotes(clientId, notes)),
    onSuccess: (_result, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: clientKeys.details() })
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) })
    },
  })
}
