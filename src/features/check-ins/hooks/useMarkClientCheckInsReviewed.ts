import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markClientCheckInsReviewed } from '@/data/checkIns'
import { activityLogKeys, checkInKeys } from '@/lib/queryKeys'

export interface MarkClientCheckInsReviewedInput {
  clientId: string
}

export function useMarkClientCheckInsReviewed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId }: MarkClientCheckInsReviewedInput) =>
      Promise.resolve(markClientCheckInsReviewed(clientId)),
    onSuccess: (marked, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: checkInKeys.forClient(clientId) })
      queryClient.invalidateQueries({ queryKey: checkInKeys.all })
      if (marked > 0) {
        queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
      }
    },
  })
}
