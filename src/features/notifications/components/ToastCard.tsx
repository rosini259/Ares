import type { ReactElement } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Toast } from '@/data/types'
import { formatElapsed } from '@/lib/utils'

interface ToastCardProps {
  toast: Toast
  onClose: (id: string) => void
  onDismiss: (id: string) => void
  isDismissing: boolean
}

export function ToastCard({
  toast,
  onClose,
  onDismiss,
  isDismissing,
}: ToastCardProps): ReactElement {
  const elapsed = formatElapsed(toast.triggerDate)

  return (
    <li className="bg-card/80 flex flex-col gap-2 rounded-lg border p-4 shadow-lg backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="text-sm font-medium">{toast.message}</p>
          {elapsed ? <p className="text-muted-foreground text-xs">{elapsed}</p> : null}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onClose(toast.id)}
          aria-label="Close notification"
          className="-me-1 -mt-1 h-7 w-7 shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        </Button>
      </div>
      <div className="flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onDismiss(toast.id)}
          disabled={isDismissing}
          aria-label={`Don't show again for ${toast.message}`}
        >
          Don&apos;t show again
        </Button>
      </div>
    </li>
  )
}
