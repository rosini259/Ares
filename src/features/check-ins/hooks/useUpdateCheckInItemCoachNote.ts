import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateCheckInItemCoachNote } from '@/data/checkIns'
import { activityLogKeys, checkInKeys } from '@/lib/queryKeys'

export interface UpdateCheckInItemCoachNoteInput {
  checkInId: string
  logType: 'workout' | 'nutrition' | 'cardio'
  entryIndex: number
  coachNote: string
}

export function useUpdateCheckInItemCoachNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ checkInId, logType, entryIndex, coachNote }: UpdateCheckInItemCoachNoteInput) =>
      Promise.resolve(updateCheckInItemCoachNote(checkInId, logType, entryIndex, coachNote)),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: checkInKeys.all })
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: activityLogKeys.forClient(result.data.clientId) })
      }
    },
  })
}
