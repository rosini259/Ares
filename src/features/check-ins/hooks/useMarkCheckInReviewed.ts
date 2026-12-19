import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markCheckInReviewed } from '@/data/checkIns'
import { activityLogKeys, checkInKeys } from '@/lib/queryKeys'

export interface MarkCheckInReviewedInput {
  checkInId: string
  clientId: string
}

export function useMarkCheckInReviewed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ checkInId }: MarkCheckInReviewedInput) =>
      Promise.resolve(markCheckInReviewed(checkInId)),
    onSuccess: (result, { clientId }) => {
      if (!result.success) {
        return
      }
      queryClient.invalidateQueries({ queryKey: checkInKeys.forClient(clientId) })
      queryClient.invalidateQueries({ queryKey: checkInKeys.all })
      queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(clientId) })
    },
  })
}
