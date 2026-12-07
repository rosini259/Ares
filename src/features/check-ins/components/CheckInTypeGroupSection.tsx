import type { ReactElement } from 'react'
import { ChevronDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn, formatDate } from '@/lib/utils'
import type { CheckInTypeGroup } from '../checkInGroups'
import { TYPE_LABELS } from '../checkInGroups'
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
}: CheckInTypeGroupSectionProps): ReactElement {
  const groupChanges = group.entries.reduce((sum, entry) => sum + entry.changes.length, 0)

  return (
    <div className="rounded-md border">
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`checkin-group-${group.type}`}
        onClick={onToggle}
        className="interactive-base hover:bg-muted/50 focus-ring flex w-full items-center justify-between gap-2 rounded-md px-4 py-3 text-left transition-colors duration-150"
      >
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{TYPE_LABELS[group.type]}</span>
          <Badge variant="outline">
            {group.entries.length} {group.entries.length === 1 ? 'check-in' : 'check-ins'}
          </Badge>
          {groupChanges > 0 && (
            <Badge variant="outline">
              {groupChanges} {groupChanges === 1 ? 'change' : 'changes'}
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
          {group.entries.map((entry) => (
            <div key={entry.checkIn.id} className="grid gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{formatDate(entry.checkIn.date)}</p>
                {entry.checkIn.reviewed ? (
                  <Badge className="bg-success/10 text-success">Reviewed</Badge>
                ) : (
                  <Badge variant="secondary">Needs review</Badge>
                )}
              </div>
              <CheckInChangesList
                changes={entry.changes}
                checkInId={entry.checkIn.id}
                isNoteSaving={isNoteSaving}
                onCoachNoteChange={onCoachNoteChange}
              />
              {entry.plan.type === 'nutrition' &&
                (entry.checkIn.nutritionLog?.water !== undefined ||
                  entry.checkIn.nutritionLog?.bodyWeight !== undefined) && (
                  <p className="text-muted-foreground text-sm">
                    {entry.checkIn.nutritionLog?.water !== undefined &&
                      `Water: ${entry.checkIn.nutritionLog.water} L`}
                    {entry.checkIn.nutritionLog?.water !== undefined &&
                      entry.checkIn.nutritionLog?.bodyWeight !== undefined &&
                      ' · '}
                    {entry.checkIn.nutritionLog?.bodyWeight !== undefined &&
                      `Body weight: ${entry.checkIn.nutritionLog.bodyWeight} kg`}
                  </p>
                )}
              {entry.checkIn.coachNotes && (
                <p className="text-muted-foreground text-sm">{entry.checkIn.coachNotes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
