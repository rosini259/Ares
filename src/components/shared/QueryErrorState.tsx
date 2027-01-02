import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface QueryErrorStateProps {
  message: string
  onRetry: () => void
  className?: string
}

export function QueryErrorState({ message, onRetry, className }: QueryErrorStateProps) {
  const { t } = useTranslation()
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-start gap-3 rounded-md border p-6', className)}
    >
      <p className="text-sm">{message}</p>
      <Button type="button" variant="outline" onClick={onRetry}>
        {t('common:tryAgain')}
      </Button>
    </div>
  )
}
