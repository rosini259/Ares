import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteProgressPhoto } from '@/data/progress'
import { progressKeys } from '@/lib/queryKeys'

export function useDeleteProgressPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id }: { id: string; clientId: string }) => {
      const result = deleteProgressPhoto(id)
      if (!result.success) {
        throw new Error(result.reason)
      }
      return result
    },
    onSuccess: (_data, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: progressKeys.photos(clientId) })
    },
  })
}
