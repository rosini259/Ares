import { CalendarClock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Plan } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { CardActions } from '@/components/shared/CardActions'
import { PlanContentSummary } from '@/features/plan-editing/components/PlanContentSummary'
import {
  planSubSubTypeLabel,
  planSubTypeLabel,
  planTagLabel,
  planTypeLabel,
} from '@/lib/presetLabels'
import { formatDate } from '@/lib/utils'

interface PlanTemplateCardProps {
  template: Plan
  onEdit: (template: Plan) => void
  onAssign: (template: Plan) => void
  onDelete: (template: Plan) => void
}

export function PlanTemplateCard({ template, onEdit, onAssign, onDelete }: PlanTemplateCardProps) {
  const { t } = useTranslation()
  const localizedSubType = planSubTypeLabel(t, template.subType)
  const localizedSubSubType = planSubSubTypeLabel(t, template.subSubType)
  const tags = template.tags.map((tag) => ({ value: tag, label: planTagLabel(t, tag) }))
  const metas = [template.subType, ...template.tags]
  const subtitle = template.subSubType
    ? `${localizedSubSubType} - ${localizedSubType}`
    : localizedSubType

  return (
    <div className="bg-card flex h-full flex-col gap-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{template.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarClock className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
            {t('plans:common.created', { date: formatDate(template.createdAt) })}
          </p>
        </div>
        <Badge variant="secondary">{planTypeLabel(t, template.type)}</Badge>
      </div>

      {metas.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {subtitle && <Badge variant="outline">{subtitle}</Badge>}
          {tags.map((tag) => (
            <Badge key={tag.value} variant="outline">
              {tag.label}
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
