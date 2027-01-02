import { CheckCircle2, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { CheckIn, Plan } from '@/data/types'
import { formatDecimal } from '@/i18n/format'
import { formatDate } from '@/lib/utils'
import { buildCheckInChanges, getChangedCount } from '../checkInDiff/builders'
import { getLoggedChangedCount } from '../checkInGroups'
import { useMarkCheckInReviewed } from '../hooks/useMarkCheckInReviewed'
import { CheckInChangesList } from './CheckInChangesList'

interface CheckInCardProps {
  plan: Plan | null
  checkIn: CheckIn
  clientName?: string
  showReviewActions?: boolean
  onOpenReview?: () => void
}

export function CheckInCard({
  plan,
  checkIn,
  clientName,
  showReviewActions = true,
  onOpenReview,
}: CheckInCardProps) {
  const { t } = useTranslation()
  const changes = plan ? buildCheckInChanges(plan, checkIn) : []
  const changedCount = plan ? getChangedCount(plan, checkIn) : getLoggedChangedCount(checkIn)
  const markReviewed = useMarkCheckInReviewed()
  const sourceLabel =
    checkIn.source === 'client_submitted'
      ? t('checkIns:status.clientSubmitted')
      : t('checkIns:status.coachEntered')
  const water = checkIn.nutritionLog?.water
  const bodyWeight = checkIn.nutritionLog?.bodyWeight

  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">
            {clientName ?? plan?.title ?? t('checkIns:deletedPlanTitle')}
          </h3>
          <p className="text-muted-foreground text-xs">
            {formatDate(checkIn.date)} · {sourceLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!plan && <Badge variant="outline">{t('checkIns:deletedPlan')}</Badge>}
          {checkIn.reviewed ? (
            <Badge className="bg-success/10 text-success">{t('checkIns:status.reviewed')}</Badge>
          ) : (
            <Badge variant="secondary">{t('checkIns:status.needsReview')}</Badge>
          )}
          {changedCount > 0 && (
            <Badge variant="outline">
              {t('checkIns:counts.itemsChanged', {
                count: changedCount,
                value: formatDecimal(changedCount),
              })}
            </Badge>
          )}
        </div>
      </div>

      {!checkIn.reviewed && showReviewActions && !onOpenReview && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={markReviewed.isPending}
            onClick={() =>
              markReviewed.mutate({ checkInId: checkIn.id, clientId: checkIn.clientId })
            }
          >
            {markReviewed.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" strokeWidth={1.5} />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
            )}
            {t('checkIns:markReviewed')}
          </Button>
        </div>
      )}

      {plan ? (
        changes.length > 0 ? (
          <CheckInChangesList changes={changes} />
        ) : (
          <p className="text-muted-foreground text-sm">{t('checkIns:allAsPlanned')}</p>
        )
      ) : (
        <p className="text-muted-foreground text-sm">{t('checkIns:deletedPlanNotice')}</p>
      )}

      {(water !== undefined || bodyWeight !== undefined) && (
        <p className="text-muted-foreground text-sm">
          {water !== undefined && t('checkIns:nutrition.water', { value: formatDecimal(water) })}
          {water !== undefined && bodyWeight !== undefined && ' · '}
          {bodyWeight !== undefined &&
            t('checkIns:nutrition.bodyWeight', { value: formatDecimal(bodyWeight) })}
        </p>
      )}

      {checkIn.coachNotes && <p className="text-muted-foreground text-sm">{checkIn.coachNotes}</p>}
    </>
  )

  return onOpenReview ? (
    <button
      type="button"
      onClick={onOpenReview}
      className="bg-card hover:bg-muted/50 focus-ring active:scale-press flex w-full flex-col gap-3 rounded-md border p-4 text-start transition-all duration-150 hover:shadow-sm"
    >
      {content}
    </button>
  ) : (
    <article className="bg-card flex flex-col gap-3 rounded-md border p-4">{content}</article>
  )
}
