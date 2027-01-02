import { CalendarClock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Plan } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { CardActions } from '@/components/shared/CardActions'
import {
  cadenceBadge,
  cadenceDescription,
  planSubSubTypeLabel,
  planSubTypeLabel,
  planTypeLabel,
} from '@/lib/presetLabels'
import { formatDate, startOfToday } from '@/lib/utils'

interface PlanCardProps {
  plan: Plan
  onEdit: (plan: Plan) => void
  onDelete: (plan: Plan) => void
}

export function PlanCard({ plan, onEdit, onDelete }: PlanCardProps) {
  const { t } = useTranslation()
  const isOverdue =
    plan.checkpointDate !== null && new Date(`${plan.checkpointDate}T00:00:00`) < startOfToday()
  const subType = planSubTypeLabel(t, plan.subType)
  const subSubType = planSubSubTypeLabel(t, plan.subSubType)
  const subtitle = plan.subSubType ? `${subSubType} — ${subType}` : subType

  return (
    <div className="bg-card flex h-full flex-col gap-3 rounded-md border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{plan.title}</h3>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <CalendarClock className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
            {plan.checkpointDate
              ? t('plans:card.checkpoint', { date: formatDate(plan.checkpointDate) })
              : t('plans:card.noCheckpoint')}
          </p>
        </div>
        <Badge variant="secondary">{planTypeLabel(t, plan.type)}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(plan.subSubType || plan.subType) && <Badge variant="outline">{subtitle}</Badge>}
        {plan.isActive ? (
          <Badge className="bg-success/10 text-success">{t('plans:card.active')}</Badge>
        ) : (
          <Badge variant="secondary" className="text-muted-foreground">
            {t('plans:card.inactive')}
          </Badge>
        )}
        {isOverdue && <Badge variant="destructive">{t('plans:card.overdue')}</Badge>}
        {plan.checkInFrequency && (
          <Badge variant="outline">{cadenceBadge(t, plan.checkInFrequency)}</Badge>
        )}
      </div>
      {plan.checkInFrequency && (
        <p className="text-muted-foreground text-xs">
          {cadenceDescription(t, plan.checkInFrequency)}
        </p>
      )}

      <CardActions title={plan.title} onEdit={() => onEdit(plan)} onDelete={() => onDelete(plan)} />
    </div>
  )
}
