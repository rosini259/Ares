import type { ReactElement } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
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
}: DialogFormActionsProps): ReactElement {
  return (
    <div className="flex justify-between gap-2">
      <div>
        {onDelete && (
          <Button type="button" variant="destructive" onClick={onDelete} disabled={isPending}>
            <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            Delete
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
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
