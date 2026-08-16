import type { ReactElement } from 'react'
import { CalendarClock, PenLine, Trash2 } from 'lucide-react'
import type { Plan, PlanType } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'

const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

const FREQUENCY_LABELS: Record<NonNullable<Plan['checkInFrequency']>, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
}

interface PlanCardProps {
  plan: Plan
  onEdit: (plan: Plan) => void
  onDelete: (plan: Plan) => void
}

export function PlanCard({ plan, onEdit, onDelete }: PlanCardProps): ReactElement {
  const isOverdue =
    plan.checkpointDate !== null && new Date(`${plan.checkpointDate}T00:00:00`) < startOfToday()

  return (
    <div className="bg-card flex flex-col gap-3 rounded-md border p-4">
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
          <Badge variant="outline">{FREQUENCY_LABELS[plan.checkInFrequency]} check-ins</Badge>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(plan)}
          aria-label={`Edit ${plan.title}`}
        >
          <PenLine className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-destructive ml-auto"
          onClick={() => onDelete(plan)}
          aria-label={`Delete ${plan.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Delete
        </Button>
      </div>
    </div>
  )
}

function startOfToday(): Date {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}
