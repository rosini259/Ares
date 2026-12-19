import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProgressPhoto } from '@/data/progress'
import { activityLogKeys, progressKeys } from '@/lib/queryKeys'

export interface UpdateProgressPhotoInput {
  id: string
  clientId: string
  imageUrl: string
  date: string
  notes?: string
  noteVisibleToClient?: boolean
}

export function useUpdateProgressPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, imageUrl, date, notes, noteVisibleToClient }: UpdateProgressPhotoInput) =>
      Promise.resolve(updateProgressPhoto(id, { imageUrl, date, notes, noteVisibleToClient })),
    onSuccess: (result, { clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: progressKeys.photos(clientId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
