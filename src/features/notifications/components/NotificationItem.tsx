import { useNavigate } from '@tanstack/react-router'
import { MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Toast } from '@/data/types'
import { useToastMessage } from '@/features/notifications/useToastMessage'
import { toLocalizedDigits } from '@/i18n/format'
import { formatElapsed } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'

interface NotificationItemProps {
  toast: Toast
  onDismiss: (id: string) => void
  isDismissing: boolean
}

export function NotificationItem({ toast, onDismiss, isDismissing }: NotificationItemProps) {
  const { t, i18n } = useTranslation()
  const message = useToastMessage(toast)
  const elapsed = formatElapsed(toast.triggerDate)
  const navigate = useNavigate()
  const push = useActionToastStore((s) => s.push)
  const isArabic = i18n.language === 'ar'
  const dateLabel = toLocalizedDigits(
    new Date(toast.triggerDate).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US'),
  )

  function handleNavigate(): void {
    navigate({ to: '/clients/$clientId', params: { clientId: toast.clientId } })
  }

  function handleMessage(event: React.MouseEvent): void {
    event.stopPropagation()
    push(t('notifications:card.messagingComing'))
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
        className="flex w-full flex-wrap items-start justify-between gap-2 text-start"
      >
        <span className="grid gap-1">
          <span className="text-sm font-medium">{message}</span>
          {elapsed ? <span className="text-muted-foreground text-xs">{elapsed}</span> : null}
          <span className="text-muted-foreground text-xs">
            {dateLabel} ·{' '}
            {toast.type === 'package_expired'
              ? t('notifications:card.package')
              : t('notifications:card.planOverdue')}
            {toast.planType ? ` · ${t(`notifications:planTypes.${toast.planType}`)}` : null}
          </span>
        </span>
        <Badge variant={toast.dismissed ? 'secondary' : 'destructive'}>
          {toast.dismissed ? t('notifications:card.dismissed') : t('notifications:card.waiting')}
        </Badge>
      </button>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleMessage}
          aria-label={t('notifications:card.messageAria', { message })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          {t('notifications:card.message')}
        </Button>
        {!toast.dismissed ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            disabled={isDismissing}
            aria-label={t('notifications:card.dontShowAgainAria', { message })}
          >
            {t('notifications:card.dontShowAgain')}
          </Button>
        ) : null}
      </div>
    </li>
  )
}
