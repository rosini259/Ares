import type { ReactElement, ReactNode } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SortableItemProps {
  id: string
  label: string
  children: ReactNode
  removeAction?: ReactNode
  className?: string
}

export function SortableItem({
  id,
  label,
  children,
  removeAction,
  className,
}: SortableItemProps): ReactElement {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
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
            aria-label={`Reorder ${label}`}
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
