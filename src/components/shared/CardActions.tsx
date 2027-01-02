import { PenLine, Trash2, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

interface CardActionsProps {
  title: string
  onEdit: () => void
  onAssign?: () => void
  onDelete: () => void
}

export function CardActions({ title, onEdit, onAssign, onDelete }: CardActionsProps) {
  const { t } = useTranslation()
  return (
    <div className="mt-auto flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onEdit}
        aria-label={t('common:editAction', { title })}
      >
        <PenLine className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
        {t('common:edit')}
      </Button>
      {onAssign && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAssign}
          aria-label={t('common:assignAction', { title })}
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          {t('common:assign')}
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="text-destructive-text ms-auto"
        onClick={onDelete}
        aria-label={t('common:deleteAction', { title })}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
        {t('common:delete')}
      </Button>
    </div>
  )
}
