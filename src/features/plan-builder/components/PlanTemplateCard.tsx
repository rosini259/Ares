import type { ReactElement } from 'react'
import { CalendarClock, PenLine, Trash2, UserPlus } from 'lucide-react'
import type { Plan, PlanType } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PlanContentSummary } from '@/features/plans/components/PlanContentSummary'
import { formatDate } from '@/lib/utils'

const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

interface PlanTemplateCardProps {
  template: Plan
  onEdit: (template: Plan) => void
  onAssign: (template: Plan) => void
  onDelete: (template: Plan) => void
}

export function PlanTemplateCard({
  template,
  onEdit,
  onAssign,
  onDelete,
}: PlanTemplateCardProps): ReactElement {
  const metas = [template.subType, ...template.tags]
  const subtitle = template.subSubType
    ? `${template.subSubType} — ${template.subType}`
    : template.subType

  return (
    <div className="bg-card flex flex-col gap-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{template.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarClock className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
            Created {formatDate(template.createdAt)}
          </p>
        </div>
        <Badge variant="secondary">{PLAN_TYPE_LABELS[template.type]}</Badge>
      </div>

      {metas.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {subtitle && <Badge variant="outline">{subtitle}</Badge>}
          {template.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <div className="min-h-5">
        <PlanContentSummary content={template.content} />
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(template)}
          aria-label={`Edit ${template.title}`}
        >
          <PenLine className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onAssign(template)}
          aria-label={`Assign ${template.title} to a client`}
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Assign
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-destructive ml-auto"
          onClick={() => onDelete(template)}
          aria-label={`Delete ${template.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          Delete
        </Button>
      </div>
    </div>
  )
}
