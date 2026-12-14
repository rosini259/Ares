import type { ReactElement } from 'react'
import { useEffect } from 'react'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useActionToastStore, type ActionToastItem } from '@/stores/actionToastStore'

const AUTO_DISMISS_MS = 4000
const ERROR_AUTO_DISMISS_MS = 6000

interface ActionToastProps {
  toast: ActionToastItem
  onDismiss: (id: string) => void
}

function ActionToast({ toast, onDismiss }: ActionToastProps): ReactElement {
  const isError = toast.variant === 'error'
  const duration = isError ? ERROR_AUTO_DISMISS_MS : AUTO_DISMISS_MS

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), duration)
    return () => clearTimeout(timer)
  }, [toast.id, onDismiss, duration])

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'bg-card/80 pointer-events-auto flex items-center gap-2 rounded-lg border p-3 shadow-md backdrop-blur-md',
        isError && 'border-destructive-text',
      )}
    >
      {isError ? (
        <AlertCircle
          className="text-destructive-text h-4 w-4 shrink-0"
          aria-hidden="true"
          strokeWidth={1.5}
        />
      ) : (
        <CheckCircle2
          className="text-success h-4 w-4 shrink-0"
          aria-hidden="true"
          strokeWidth={1.5}
        />
      )}
      <p className="text-sm font-medium">{toast.message}</p>
    </div>
  )
}

export function ActionToastHost(): ReactElement {
  const toasts = useActionToastStore((s) => s.toasts)
  const dismiss = useActionToastStore((s) => s.dismiss)

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 left-1/2 z-100 flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4"
    >
      {toasts.map((toast) => (
        <ActionToast key={toast.id} toast={toast} onDismiss={dismiss} />
      ))}
    </div>
  )
}
