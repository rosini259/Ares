import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteProgressPhoto } from '@/data/progress'
import { activityLogKeys, progressKeys } from '@/lib/queryKeys'

export function useDeleteProgressPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string; clientId: string }) =>
      Promise.resolve(deleteProgressPhoto(id)),
    onSuccess: (result, { clientId }) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: progressKeys.photos(clientId) })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
