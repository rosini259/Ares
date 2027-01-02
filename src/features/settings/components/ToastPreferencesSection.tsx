import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Coach } from '@/data/types'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useSetToastPopupsEnabled } from '../hooks/useSetToastPopupsEnabled'

interface ToastPreferencesSectionProps {
  coach: Coach
}

export function ToastPreferencesSection({ coach }: ToastPreferencesSectionProps) {
  const { t } = useTranslation()
  const setPopupsEnabled = useSetToastPopupsEnabled()
  const push = useActionToastStore((s) => s.push)

  function handleToggle(enabled: boolean): void {
    setPopupsEnabled.mutate(
      { coachId: coach.id, enabled },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('settings:toastPreferences.notFound'))
            return
          }
          push(
            enabled
              ? t('settings:toastPreferences.enabledToast')
              : t('settings:toastPreferences.disabledToast'),
          )
        },
      },
    )
  }

  return (
    <section aria-labelledby="settings-toast-heading">
      <h2 id="settings-toast-heading" className="font-heading mb-3 text-lg font-semibold">
        {t('settings:toastPreferences.heading')}
      </h2>
      <div className="bg-card flex items-start justify-between gap-4 rounded-md border p-4">
        <div className="grid gap-1">
          <Label htmlFor="toast-popups">{t('settings:toastPreferences.showPopups')}</Label>
          <p id="toast-popups-hint" className="text-muted-foreground text-sm">
            {t('settings:toastPreferences.hint')}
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
