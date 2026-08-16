import type { ReactElement } from 'react'
import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useActionToastStore, type ActionToastItem } from '@/stores/actionToastStore'

const AUTO_DISMISS_MS = 4000

interface ActionToastProps {
  toast: ActionToastItem
  onDismiss: (id: string) => void
}

function ActionToast({ toast, onDismiss }: ActionToastProps): ReactElement {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [toast.id, onDismiss])

  return (
    <div
      role="status"
      className="bg-card/80 pointer-events-auto flex items-center gap-2 rounded-lg border p-3 shadow-md backdrop-blur-md"
    >
      <CheckCircle2
        className="text-success h-4 w-4 shrink-0"
        aria-hidden="true"
        strokeWidth={1.5}
      />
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
      className="z-toast pointer-events-none fixed bottom-4 left-1/2 flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4"
    >
      {toasts.map((toast) => (
        <ActionToast key={toast.id} toast={toast} onDismiss={dismiss} />
      ))}
    </div>
  )
}
