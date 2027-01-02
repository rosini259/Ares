import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { formatDecimal } from '@/i18n/format'
import { planTypeLabel } from '@/lib/presetLabels'
import { cn, formatDate } from '@/lib/utils'
import type { CheckInTypeGroup } from '../checkInGroups'
import { getLoggedChangedCount } from '../checkInGroups'
import type { UpdateCheckInItemCoachNoteInput } from '../hooks/useUpdateCheckInItemCoachNote'
import { CheckInChangesList } from './CheckInChangesList'

interface CheckInTypeGroupSectionProps {
  group: CheckInTypeGroup
  isExpanded: boolean
  onToggle: () => void
  isNoteSaving: boolean
  onCoachNoteChange: (input: UpdateCheckInItemCoachNoteInput) => void
}

export function CheckInTypeGroupSection({
  group,
  isExpanded,
  onToggle,
  isNoteSaving,
  onCoachNoteChange,
}: CheckInTypeGroupSectionProps) {
  const { t } = useTranslation()
  const groupChanges = group.entries.reduce(
    (sum, entry) =>
      sum + (entry.plan ? entry.changes.length : getLoggedChangedCount(entry.checkIn)),
    0,
  )

  return (
    <div className="rounded-md border">
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`checkin-group-${group.type}`}
        onClick={onToggle}
        className="interactive-base hover:bg-muted/50 focus-ring flex w-full items-center justify-between gap-2 rounded-md px-4 py-3 text-start transition-colors duration-150"
      >
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{planTypeLabel(t, group.type)}</span>
          <Badge variant="outline">
            {t('checkIns:counts.checkIns', {
              count: group.entries.length,
              value: formatDecimal(group.entries.length),
            })}
          </Badge>
          {groupChanges > 0 && (
            <Badge variant="outline">
              {t('checkIns:counts.changes', {
                count: groupChanges,
                value: formatDecimal(groupChanges),
              })}
            </Badge>
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn('h-4 w-4 transition-transform duration-150', isExpanded && 'rotate-180')}
        />
      </button>
      {isExpanded && (
        <div id={`checkin-group-${group.type}`} className="grid gap-4 px-4 pb-4">
          {group.entries.map((entry) => {
            const water = entry.checkIn.nutritionLog?.water
            const bodyWeight = entry.checkIn.nutritionLog?.bodyWeight
            return (
              <div key={entry.checkIn.id} className="grid gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">{formatDate(entry.checkIn.date)}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {!entry.plan && <Badge variant="outline">{t('checkIns:deletedPlan')}</Badge>}
                    {entry.checkIn.reviewed ? (
                      <Badge className="bg-success/10 text-success">
                        {t('checkIns:status.reviewed')}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">{t('checkIns:status.needsReview')}</Badge>
                    )}
                  </div>
                </div>
                {entry.plan ? (
                  <CheckInChangesList
                    changes={entry.changes}
                    checkInId={entry.checkIn.id}
                    isNoteSaving={isNoteSaving}
                    onCoachNoteChange={onCoachNoteChange}
                  />
                ) : (
                  <p className="text-muted-foreground text-sm">{t('checkIns:deletedPlanNotice')}</p>
                )}
                {(water !== undefined || bodyWeight !== undefined) && (
                  <p className="text-muted-foreground text-sm">
                    {water !== undefined &&
                      t('checkIns:nutrition.water', { value: formatDecimal(water) })}
                    {water !== undefined && bodyWeight !== undefined && ' · '}
                    {bodyWeight !== undefined &&
                      t('checkIns:nutrition.bodyWeight', {
                        value: formatDecimal(bodyWeight),
                      })}
                  </p>
                )}
                {entry.checkIn.coachNotes && (
                  <p className="text-muted-foreground text-sm">{entry.checkIn.coachNotes}</p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
