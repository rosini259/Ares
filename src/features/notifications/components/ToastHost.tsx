import type { ReactElement } from 'react'
import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCoach } from '@/features/settings/hooks/useCoach'
import { useActiveToasts } from '@/features/notifications/hooks/useActiveToasts'
import { useDismissToast } from '@/features/notifications/hooks/useDismissToast'
import { formatElapsed } from '@/lib/utils'

const MAX_VISIBLE_TOASTS = 5

export function ToastHost(): ReactElement | null {
  const { data: coach } = useCoach()
  const coachId = coach?.id ?? ''
  const { data: toasts } = useActiveToasts(coachId)
  const dismissToast = useDismissToast()
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set())

  const active = (toasts ?? []).filter((toast) => !hiddenIds.has(toast.id))
  const visible = active.slice(0, MAX_VISIBLE_TOASTS)
  const pendingCount = Math.max(0, active.length - MAX_VISIBLE_TOASTS)

  function handleClose(id: string): void {
    setHiddenIds((previous) => new Set(previous).add(id))
  }

  if (coach?.toastPopupsEnabled === false) {
    return null
  }

  if (visible.length === 0) {
    return (
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4"
      />
    )
  }

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-h-96 w-full max-w-sm flex-col gap-2 overflow-y-auto px-4"
    >
      {visible.map((toast) => {
        const elapsed = formatElapsed(toast.triggerDate)
        return (
          <div
            key={toast.id}
            role="status"
            className="bg-card/80 pointer-events-auto flex flex-col gap-2 rounded-lg border p-4 shadow-lg backdrop-blur-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="grid gap-1">
                <p className="text-sm font-medium">{toast.message}</p>
                {elapsed ? <p className="text-muted-foreground text-xs">{elapsed}</p> : null}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleClose(toast.id)}
                aria-label="Close notification"
                className="-mt-1 -mr-1 h-7 w-7 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
              </Button>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => dismissToast.mutate(toast.id)}
                disabled={dismissToast.isPending}
                aria-label={`Don't show again for ${toast.message}`}
              >
                Don&apos;t show again
              </Button>
            </div>
          </div>
        )
      })}
      {pendingCount > 0 ? (
        <p className="text-muted-foreground pointer-events-auto text-center text-xs">
          +{pendingCount} more notification{pendingCount === 1 ? '' : 's'} queued
        </p>
      ) : null}
    </div>
  )
}
