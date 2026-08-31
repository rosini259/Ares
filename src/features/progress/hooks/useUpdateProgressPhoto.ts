import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProgressPhoto } from '@/data/progress'
import { progressKeys } from '@/lib/queryKeys'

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
    mutationFn: async ({
      id,
      imageUrl,
      date,
      notes,
      noteVisibleToClient,
    }: UpdateProgressPhotoInput) => {
      const result = updateProgressPhoto(id, { imageUrl, date, notes, noteVisibleToClient })
      if (!result.success) {
        throw new Error(result.reason)
      }
      return result.data
    },
    onSuccess: (_data, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: progressKeys.photos(clientId) })
    },
  })
}
