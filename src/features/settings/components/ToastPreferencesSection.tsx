import type { ReactElement } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Coach } from '@/data/types'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useSetToastPopupsEnabled } from '../hooks/useSetToastPopupsEnabled'

interface ToastPreferencesSectionProps {
  coach: Coach
}

export function ToastPreferencesSection({ coach }: ToastPreferencesSectionProps): ReactElement {
  const setPopupsEnabled = useSetToastPopupsEnabled()
  const push = useActionToastStore((s) => s.push)

  function handleToggle(enabled: boolean): void {
    setPopupsEnabled.mutate(
      { coachId: coach.id, enabled },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push('Coach profile not found')
            return
          }
          push(enabled ? 'Toast popups turned on' : 'Toast popups turned off')
        },
      },
    )
  }

  return (
    <section aria-labelledby="settings-toast-heading">
      <h2 id="settings-toast-heading" className="font-heading mb-3 text-lg font-semibold">
        Toast preferences
      </h2>
      <div className="bg-card flex items-start justify-between gap-4 rounded-md border p-4">
        <div className="grid gap-1">
          <Label htmlFor="toast-popups">Show toast popups</Label>
          <p id="toast-popups-hint" className="text-muted-foreground text-sm">
            Turn this off to stop popups. Notifications are still saved and listed on the
            Notifications page.
          </p>
        </div>
        <Switch
          id="toast-popups"
          checked={coach.toastPopupsEnabled}
          disabled={setPopupsEnabled.isPending}
          aria-describedby="toast-popups-hint"
          onCheckedChange={handleToggle}
        />
      </div>
    </section>
  )
}
