import type { ReactElement } from 'react'
import { CalendarClock } from 'lucide-react'
import type { Plan } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { CardActions } from '@/components/shared/CardActions'
import { PlanContentSummary } from '@/features/plan-editing/components/PlanContentSummary'
import { PLAN_TYPE_LABELS } from '@/lib/planPresets'
import { formatDate } from '@/lib/utils'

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
    <div className="bg-card flex h-full flex-col gap-3 rounded-md border p-4">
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

      <CardActions
        title={template.title}
        onEdit={() => onEdit(template)}
        onAssign={() => onAssign(template)}
        onDelete={() => onDelete(template)}
      />
    </div>
  )
}
