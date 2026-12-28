import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToastCard } from '@/features/notifications/components/ToastCard'
import { useActiveToasts } from '@/features/notifications/hooks/useActiveToasts'
import { useDismissToast } from '@/features/notifications/hooks/useDismissToast'
import { shouldOpenToastPanel } from '@/features/notifications/toastPanel'
import { useCoach } from '@/hooks/useCoach'
import { cn } from '@/lib/utils'

const MAX_VISIBLE_TOASTS = 5
const TOAST_PANEL_ID = 'toast-panel'

function isDesktopViewport(): boolean {
  return window.matchMedia('(min-width: 1024px)').matches
}

export function ToastHost() {
  const { data: coach } = useCoach()
  const coachId = coach?.id ?? ''
  const { data: toasts } = useActiveToasts(coachId)
  const dismissToast = useDismissToast()
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set())
  const [open, setOpen] = useState(false)
  const initialised = useRef(false)
  const bellRef = useRef<HTMLButtonElement>(null)

  const active = (toasts ?? []).filter((toast) => !hiddenIds.has(toast.id))
  const visible = active.slice(0, MAX_VISIBLE_TOASTS)
  const pendingCount = Math.max(0, active.length - MAX_VISIBLE_TOASTS)
  const count = active.length

  useEffect(() => {
    if (initialised.current || toasts === undefined) {
      return
    }
    initialised.current = true
    setOpen(shouldOpenToastPanel(toasts.length, isDesktopViewport()))
  }, [toasts])

  useEffect(() => {
    if (!open) {
      return
    }
    function handleEscape(event: globalThis.KeyboardEvent): void {
      if (event.key !== 'Escape') {
        return
      }
      setOpen(false)
      bellRef.current?.focus()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [open])

  function handleClose(id: string): void {
    setHiddenIds((previous) => new Set(previous).add(id))
  }

  if (coach?.toastPopupsEnabled === false) {
    return null
  }

  return (
    <div className="flex items-center">
      <Button
        ref={bellRef}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={count > 0 ? `Notifications, ${count} active` : 'Notifications'}
        aria-expanded={open}
        aria-controls={TOAST_PANEL_ID}
        onClick={() => setOpen((previous) => !previous)}
        className="relative"
      >
        <Bell className="h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
        {count > 0 ? (
          <span
            aria-hidden="true"
            className="bg-destructive text-destructive-foreground absolute -end-1 -top-1 min-w-5 rounded-full px-1 text-center text-xs font-medium"
          >
            {count}
          </span>
        ) : null}
      </Button>
      <div role="status" aria-live="polite" aria-atomic="false" className="sr-only">
        {active.map((toast) => (
          <p key={toast.id}>{toast.message}</p>
        ))}
      </div>
      {createPortal(
        <section
          id={TOAST_PANEL_ID}
          aria-label="Toast notifications"
          inert={!open}
          className={cn('toast-panel', open ? 'translate-x-0' : 'invisible translate-x-full')}
        >
          {visible.length === 0 ? (
            <p className="text-muted-foreground text-sm">No active notifications.</p>
          ) : (
            <ul className="flex flex-col gap-2" aria-label="Active notifications">
              {visible.map((toast) => (
                <ToastCard
                  key={toast.id}
                  toast={toast}
                  onClose={handleClose}
                  onDismiss={(id) => dismissToast.mutate(id)}
                  isDismissing={dismissToast.isPending}
                />
              ))}
            </ul>
          )}
          {pendingCount > 0 ? (
            <p className="text-muted-foreground text-center text-xs">
              +{pendingCount} more notification{pendingCount === 1 ? '' : 's'} queued
            </p>
          ) : null}
        </section>,
        document.body,
      )}
    </div>
  )
}
