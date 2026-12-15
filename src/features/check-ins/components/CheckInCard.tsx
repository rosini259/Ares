import type { ReactElement } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { CheckIn, Plan } from '@/data/types'
import { formatDate } from '@/lib/utils'
import { buildCheckInChanges, getChangedCount } from '../checkInDiff/builders'
import { DELETED_PLAN_LABEL, getLoggedChangedCount } from '../checkInGroups'
import { useMarkCheckInReviewed } from '../hooks/useMarkCheckInReviewed'
import { CheckInChangesList } from './CheckInChangesList'

interface CheckInCardProps {
  plan: Plan | null
  checkIn: CheckIn
  clientName?: string
  showReviewActions?: boolean
  onOpenReview?: () => void
}

const SOURCE_LABELS: Record<CheckIn['source'], string> = {
  client_submitted: 'Client submitted',
  coach_manual: 'Coach entered',
}

export function CheckInCard({
  plan,
  checkIn,
  clientName,
  showReviewActions = true,
  onOpenReview,
}: CheckInCardProps): ReactElement {
  const changes = plan ? buildCheckInChanges(plan, checkIn) : []
  const changedCount = plan ? getChangedCount(plan, checkIn) : getLoggedChangedCount(checkIn)
  const markReviewed = useMarkCheckInReviewed()

  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{clientName ?? plan?.title ?? 'Deleted plan'}</h3>
          <p className="text-muted-foreground text-xs">
            {formatDate(checkIn.date)} · {SOURCE_LABELS[checkIn.source]}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!plan && <Badge variant="outline">{DELETED_PLAN_LABEL}</Badge>}
          {checkIn.reviewed ? (
            <Badge className="bg-success/10 text-success">Reviewed</Badge>
          ) : (
            <Badge variant="secondary">Needs review</Badge>
          )}
          {changedCount > 0 && (
            <Badge variant="outline">
              {changedCount} {changedCount === 1 ? 'item' : 'items'} changed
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
            Mark reviewed
          </Button>
        </div>
      )}

      {plan ? (
        changes.length > 0 ? (
          <CheckInChangesList changes={changes} />
        ) : (
          <p className="text-muted-foreground text-sm">All items as planned.</p>
        )
      ) : (
        <p className="text-muted-foreground text-sm">
          This plan was deleted. The check-in is kept, but there is no plan content to compare
          against.
        </p>
      )}

      {(checkIn.nutritionLog?.water !== undefined ||
        checkIn.nutritionLog?.bodyWeight !== undefined) && (
        <p className="text-muted-foreground text-sm">
          {checkIn.nutritionLog?.water !== undefined && `Water: ${checkIn.nutritionLog.water} L`}
          {checkIn.nutritionLog?.water !== undefined &&
            checkIn.nutritionLog?.bodyWeight !== undefined &&
            ' · '}
          {checkIn.nutritionLog?.bodyWeight !== undefined &&
            `Body weight: ${checkIn.nutritionLog.bodyWeight} kg`}
        </p>
      )}

      {checkIn.coachNotes && <p className="text-muted-foreground text-sm">{checkIn.coachNotes}</p>}
    </>
  )

  return onOpenReview ? (
    <button
      type="button"
      onClick={onOpenReview}
      className="bg-card hover:bg-muted/50 focus-ring active:scale-press flex w-full flex-col gap-3 rounded-md border p-4 text-left transition-all duration-150 hover:shadow-sm"
    >
      {content}
    </button>
  ) : (
    <article className="bg-card flex flex-col gap-3 rounded-md border p-4">{content}</article>
  )
}
