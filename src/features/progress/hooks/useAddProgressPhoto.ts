import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addProgressPhoto } from '@/data/progress'
import { activityLogKeys, progressKeys } from '@/lib/queryKeys'

export interface AddProgressPhotoInput {
  clientId: string
  imageUrl: string
  date: string
  notes?: string
  noteVisibleToClient?: boolean
}

export function useAddProgressPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId, imageUrl, date, notes, noteVisibleToClient }: AddProgressPhotoInput) =>
      Promise.resolve(addProgressPhoto(clientId, imageUrl, date, notes, noteVisibleToClient)),
    onSuccess: (_data, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: progressKeys.photos(clientId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
