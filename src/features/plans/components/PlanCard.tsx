import type { ReactElement } from 'react'
import { CalendarClock } from 'lucide-react'
import type { Plan } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { CardActions } from '@/components/shared/CardActions'
import { CADENCE_DESCRIPTIONS, CADENCE_LABELS } from '@/lib/checkInCadence'
import { PLAN_TYPE_LABELS } from '@/lib/planPresets'
import { formatDate, startOfToday } from '@/lib/utils'

interface PlanCardProps {
  plan: Plan
  onEdit: (plan: Plan) => void
  onDelete: (plan: Plan) => void
}

export function PlanCard({ plan, onEdit, onDelete }: PlanCardProps): ReactElement {
  const isOverdue =
    plan.checkpointDate !== null && new Date(`${plan.checkpointDate}T00:00:00`) < startOfToday()

  return (
    <div className="bg-card flex h-full flex-col gap-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{plan.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarClock className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
            {plan.checkpointDate
              ? `Checkpoint ${formatDate(plan.checkpointDate)}`
              : 'No checkpoint set'}
          </p>
        </div>
        <Badge variant="secondary">{PLAN_TYPE_LABELS[plan.type]}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(plan.subSubType || plan.subType) && (
          <Badge variant="outline">
            {plan.subSubType ? `${plan.subSubType} — ${plan.subType}` : plan.subType}
          </Badge>
        )}
        {plan.isActive ? (
          <Badge className="bg-success/10 text-success">Active</Badge>
        ) : (
          <Badge variant="secondary" className="text-muted-foreground">
            Inactive
          </Badge>
        )}
        {isOverdue && <Badge variant="destructive">Checkpoint overdue</Badge>}
        {plan.checkInFrequency && (
          <Badge variant="outline">{CADENCE_LABELS[plan.checkInFrequency]} check-ins</Badge>
        )}
      </div>
      {plan.checkInFrequency && (
        <p className="text-muted-foreground text-xs">
          {CADENCE_DESCRIPTIONS[plan.checkInFrequency]}
        </p>
      )}

      <CardActions title={plan.title} onEdit={() => onEdit(plan)} onDelete={() => onDelete(plan)} />
    </div>
  )
}
