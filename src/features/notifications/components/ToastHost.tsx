import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { Toast } from '@/data/types'
import { ToastCard } from '@/features/notifications/components/ToastCard'
import { useActiveToasts } from '@/features/notifications/hooks/useActiveToasts'
import { useToastMessage } from '@/features/notifications/useToastMessage'
import { useDismissToast } from '@/features/notifications/hooks/useDismissToast'
import { shouldOpenToastPanel } from '@/features/notifications/toastPanel'
import { useCoach } from '@/hooks/useCoach'
import { toLocalizedDigits } from '@/i18n/format'
import { cn } from '@/lib/utils'

const MAX_VISIBLE_TOASTS = 5
const TOAST_PANEL_ID = 'toast-panel'

function isDesktopViewport(): boolean {
  return window.matchMedia('(min-width: 1024px)').matches
}

function ToastLiveMessage({ toast }: { toast: Toast }) {
  const message = useToastMessage(toast)
  return <p>{message}</p>
}

export function ToastHost() {
  const { t } = useTranslation()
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
        aria-label={
          count > 0
            ? t('notifications:panel.bellAriaActive', {
                count,
                value: toLocalizedDigits(String(count)),
              })
            : t('notifications:panel.bellAria')
        }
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
            {toLocalizedDigits(String(count))}
          </span>
        ) : null}
      </Button>
      <div role="status" aria-live="polite" aria-atomic="false" className="sr-only">
        {active.map((toast) => (
          <ToastLiveMessage key={toast.id} toast={toast} />
        ))}
      </div>
      {createPortal(
        <section
          id={TOAST_PANEL_ID}
          aria-label={t('notifications:panel.regionAria')}
          inert={!open}
          className={cn(
            'toast-panel',
            open ? 'translate-x-0' : 'invisible translate-x-full rtl:-translate-x-full',
          )}
        >
          {visible.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t('notifications:panel.empty')}</p>
          ) : (
            <ul className="flex flex-col gap-2" aria-label={t('notifications:panel.listAria')}>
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
              {t('notifications:panel.queued', {
                count: pendingCount,
                value: toLocalizedDigits(String(pendingCount)),
              })}
            </p>
          ) : null}
        </section>,
        document.body,
      )}
    </div>
  )
}
