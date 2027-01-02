import { Loader2, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

interface DialogFormActionsProps {
  isPending: boolean
  submitLabel: string
  onCancel: () => void
  onDelete?: () => void
}

export function DialogFormActions({
  isPending,
  submitLabel,
  onCancel,
  onDelete,
}: DialogFormActionsProps) {
  const { t } = useTranslation()
  return (
    <div className="flex justify-between gap-2">
      <div>
        {onDelete && (
          <Button type="button" variant="destructive" onClick={onDelete} disabled={isPending}>
            <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            {t('common:delete')}
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t('common:cancel')}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
          )}
          {submitLabel}
        </Button>
      </div>
    </div>
  )
}
