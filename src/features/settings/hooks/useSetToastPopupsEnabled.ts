import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setToastPopupsEnabled } from '@/data/coach'
import { settingsKeys } from '@/lib/queryKeys'

export interface SetToastPopupsEnabledInput {
  coachId: string
  enabled: boolean
}

export function useSetToastPopupsEnabled() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ coachId, enabled }: SetToastPopupsEnabledInput) =>
      Promise.resolve(setToastPopupsEnabled(coachId, enabled)),
    onSuccess: (result) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: settingsKeys.coach() })
    },
  })
}
