import { CalendarClock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { CardActions } from '@/components/shared/CardActions'
import type { SubscriptionOffer } from '@/data/types'
import { formatDecimal } from '@/i18n/format'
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
}: SubscriptionOfferCardProps) {
  const { t } = useTranslation()
  const durationValue = formatDecimal(offer.durationDays)
  const monthsValue = formatDecimal(Math.round(offer.durationDays / 30))
  return (
    <div className="bg-card flex h-full min-h-55 flex-col gap-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{offer.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarClock className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
            {t('subscriptions:offerCard.created', { date: formatDate(offer.createdAt) })}
          </p>
        </div>
        <Badge variant="secondary">
          {t('subscriptions:offerCard.price', { price: formatDecimal(offer.price) })}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">
          {t('subscriptions:offerCard.day', {
            count: offer.durationDays,
            value: durationValue,
          })}
        </Badge>
        <span className="text-muted-foreground text-xs">
          {t('subscriptions:offerCard.months', { value: monthsValue })}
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
      <CardActions
        title={offer.title}
        onEdit={() => onEdit(offer)}
        onAssign={() => onAssign(offer)}
        onDelete={() => onDelete(offer)}
      />
    </div>
  )
}
