import type { ReactNode } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

interface SortableItemProps {
  id: string
  label: string
  children: ReactNode
  removeAction?: ReactNode
  className?: string
}

export function SortableItem({ id, label, children, removeAction, className }: SortableItemProps) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })
  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'rounded-md border p-3',
        isDragging ? 'z-10 opacity-90 shadow-md' : 'border-border',
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            className="focus-ring text-muted-foreground hover:text-foreground shrink-0 cursor-grab touch-none rounded-sm p-1"
            aria-label={t('common:reorderAction', { label })}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          </button>
          <span className="truncate text-sm font-medium">{label}</span>
        </div>
        {removeAction}
      </div>
      {children}
    </div>
  )
}
