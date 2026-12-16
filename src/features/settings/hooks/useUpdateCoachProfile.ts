import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateCoachProfile } from '@/data/coach'
import { settingsKeys } from '@/lib/queryKeys'

export interface UpdateCoachProfileInput {
  coachId: string
  name: string
  email: string
  bio?: string
  photoUrl?: string
}

export function useUpdateCoachProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ coachId, ...profile }: UpdateCoachProfileInput) =>
      Promise.resolve(updateCoachProfile(coachId, profile)),
    onSuccess: (result) => {
      if (!result.success) return
      queryClient.invalidateQueries({ queryKey: settingsKeys.coach() })
    },
  })
}
