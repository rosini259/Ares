import type { ReactElement } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { MessageCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Toast } from '@/data/types'
import { formatElapsed } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'

interface NotificationItemProps {
  toast: Toast
  onDismiss: (id: string) => void
  isDismissing: boolean
}

export function NotificationItem({
  toast,
  onDismiss,
  isDismissing,
}: NotificationItemProps): ReactElement {
  const elapsed = formatElapsed(toast.triggerDate)
  const navigate = useNavigate()
  const push = useActionToastStore((s) => s.push)

  function handleNavigate(): void {
    navigate({ to: '/clients/$clientId', params: { clientId: toast.clientId } })
  }

  function handleMessage(event: React.MouseEvent): void {
    event.stopPropagation()
    push(`Messaging client is coming in Release 2`)
  }

  function handleDismiss(event: React.MouseEvent): void {
    event.stopPropagation()
    onDismiss(toast.id)
  }

  return (
    <li className="card-interactive flex flex-col gap-2">
      <button
        type="button"
        onClick={handleNavigate}
        className="flex w-full flex-wrap items-start justify-between gap-2 text-left"
        aria-label={`View ${toast.message}`}
      >
        <span className="grid gap-1">
          <span className="text-sm font-medium">{toast.message}</span>
          {elapsed ? <span className="text-muted-foreground text-xs">{elapsed}</span> : null}
          <span className="text-muted-foreground text-xs">
            {new Date(toast.triggerDate).toLocaleDateString()} ·{' '}
            {toast.type === 'package_expired' ? 'Package' : 'Plan overdue'}
            {toast.planType ? ` · ${toast.planType}` : null}
          </span>
        </span>
        <Badge variant={toast.dismissed ? 'secondary' : 'destructive'}>
          {toast.dismissed ? 'Dismissed' : 'Waiting'}
        </Badge>
      </button>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleMessage}
          aria-label={`Message about ${toast.message}`}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          Message
        </Button>
        {!toast.dismissed ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            disabled={isDismissing}
            aria-label={`Dismiss ${toast.message}`}
          >
            Don&apos;t show again
          </Button>
        ) : null}
      </div>
    </li>
  )
}
