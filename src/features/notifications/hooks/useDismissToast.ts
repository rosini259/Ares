import { useMutation, useQueryClient } from '@tanstack/react-query'
import { dismissToast } from '@/data/toasts'
import { toastKeys } from '@/lib/queryKeys'

export function useDismissToast() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (toastId: string) => Promise.resolve(dismissToast(toastId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: toastKeys.all })
    },
  })
}
