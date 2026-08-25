import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markClientCheckInsReviewed } from '@/data/checkIns'
import { checkInKeys } from '@/lib/queryKeys'

export interface MarkClientCheckInsReviewedInput {
  clientId: string
}

export function useMarkClientCheckInsReviewed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ clientId }: MarkClientCheckInsReviewedInput) =>
      Promise.resolve(markClientCheckInsReviewed(clientId)),
    onSuccess: (_marked, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: checkInKeys.forClient(clientId) })
      queryClient.invalidateQueries({ queryKey: checkInKeys.all })
    },
  })
}
