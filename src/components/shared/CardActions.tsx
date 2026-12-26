import type { ReactElement } from 'react'
import { PenLine, Trash2, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CardActionsProps {
  title: string
  onEdit: () => void
  onAssign?: () => void
  onDelete: () => void
}

export function CardActions({ title, onEdit, onAssign, onDelete }: CardActionsProps): ReactElement {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onEdit}
        aria-label={`Edit ${title}`}
      >
        <PenLine className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
        Edit
      </Button>
      {onAssign && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAssign}
          aria-label={`Assign ${title} to a client`}
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Assign
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="text-destructive-text ml-auto"
        onClick={onDelete}
        aria-label={`Delete ${title}`}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
        Delete
      </Button>
    </div>
  )
}
