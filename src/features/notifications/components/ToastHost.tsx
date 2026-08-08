import type { ReactElement } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToastStore } from '@/stores/toastStore'

export function ToastHost(): ReactElement {
  const visible = useToastStore((s) => s.visible)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4"
    >
      {visible.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="bg-card/80 pointer-events-auto flex items-start justify-between gap-3 rounded-lg border p-4 shadow-lg backdrop-blur-md"
        >
          <p className="text-sm font-medium">{toast.message}</p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => dismiss(toast.id)}
            aria-label="Dismiss notification"
            className="-mt-1 -mr-1 h-7 w-7 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          </Button>
        </div>
      ))}
    </div>
  )
}
