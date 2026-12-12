import type { ReactElement } from 'react'
import { CalendarClock, PenLine, Trash2, UserPlus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { SubscriptionOffer } from '@/data/types'
import { formatDate } from '@/lib/utils'

interface SubscriptionOfferCardProps {
  offer: SubscriptionOffer
  onAssign: (offer: SubscriptionOffer) => void
  onDelete: (offer: SubscriptionOffer) => void
  onEdit: (offer: SubscriptionOffer) => void
}

export function SubscriptionOfferCard({
  offer,
  onAssign,
  onDelete,
  onEdit,
}: SubscriptionOfferCardProps): ReactElement {
  return (
    <div className="bg-card flex min-h-55 flex-col gap-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{offer.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarClock className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
            Created {formatDate(offer.createdAt)}
          </p>
        </div>
        <Badge variant="secondary">${offer.price}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">
          {offer.durationDays} {offer.durationDays === 1 ? 'day' : 'days'}
        </Badge>
        <span className="text-muted-foreground text-xs">
          {Math.round(offer.durationDays / 30)} month(s)
        </span>
      </div>
      {offer.description ? (
        <p className="text-muted-foreground line-clamp-3 overflow-hidden text-sm text-ellipsis">
          {offer.description}
        </p>
      ) : (
        <p className="text-muted-foreground line-clamp-3 min-h-5 text-sm" aria-hidden="true">
          &nbsp;
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(offer)}
          aria-label={`Edit ${offer.title}`}
        >
          <PenLine className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onAssign(offer)}
          aria-label={`Assign ${offer.title} to a client`}
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Assign
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-destructive-text ml-auto"
          onClick={() => onDelete(offer)}
          aria-label={`Delete ${offer.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Delete
        </Button>
      </div>
    </div>
  )
}
