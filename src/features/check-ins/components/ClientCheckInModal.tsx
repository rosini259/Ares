import type { ReactElement } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ChevronDown, Loader2, MessageCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SegmentedControl } from '@/components/ui/segmented'
import type { CheckIn, Client, Plan, PlanType } from '@/data/types'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'
import { buildCheckInChanges } from '../checkInDiff/builders'
import type { CheckInChange, ComparisonMode } from '../checkInDiff/types'
import { useMarkClientCheckInsReviewed } from '../hooks/useMarkClientCheckInsReviewed'
import { useUpdateCheckInItemCoachNote } from '../hooks/useUpdateCheckInItemCoachNote'
import { CheckInChangesList } from './CheckInChangesList'

const TYPE_ORDER: PlanType[] = ['workout', 'nutrition', 'cardio']

const TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

const COMPARISON_OPTIONS: { value: ComparisonMode; label: string }[] = [
  { value: 'plan', label: 'Vs plan' },
  { value: 'previous', label: 'Vs previous' },
]

interface GroupEntry {
  checkIn: CheckIn
  plan: Plan
  changes: CheckInChange[]
}

interface CheckInTypeGroup {
  type: PlanType
  entries: GroupEntry[]
}

function buildGroups(
  checkIns: CheckIn[],
  plansById: Map<string, Plan>,
  comparisonMode: ComparisonMode,
): CheckInTypeGroup[] {
  const groupsByType = new Map<PlanType, GroupEntry[]>()
  const ordered = [...checkIns].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  for (let i = 0; i < ordered.length; i++) {
    const checkIn = ordered[i]
    const plan = plansById.get(checkIn.planId)
    if (!plan) {
      continue
    }
    const previousCheckIn = ordered[i + 1]
    const entries = groupsByType.get(plan.type) ?? []
    entries.push({
      checkIn,
      plan,
      changes: buildCheckInChanges(plan, checkIn, previousCheckIn, comparisonMode),
    })
    groupsByType.set(plan.type, entries)
  }
  return TYPE_ORDER.filter((type) => groupsByType.has(type)).map((type) => ({
    type,
    entries: groupsByType.get(type) ?? [],
  }))
}

interface ClientCheckInModalProps {
  client: Client
  checkIns: CheckIn[]
  plansById: Map<string, Plan>
  open: boolean
  onClose: () => void
}

export function ClientCheckInModal({
  client,
  checkIns,
  plansById,
  open,
  onClose,
}: ClientCheckInModalProps): ReactElement {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('plan')
  const markReviewed = useMarkClientCheckInsReviewed()
  const updateNote = useUpdateCheckInItemCoachNote()
  const push = useActionToastStore((s) => s.push)

  useEffect(() => {
    if (!open) {
      setExpanded({})
      setComparisonMode('plan')
    }
  }, [open])

  const groups = useMemo(
    () => buildGroups(checkIns, plansById, comparisonMode),
    [checkIns, plansById, comparisonMode],
  )
  const hasUnreviewed = checkIns.some((checkIn) => !checkIn.reviewed)
  const totalChanges = groups.reduce(
    (sum, group) =>
      sum + group.entries.reduce((entrySum, entry) => entrySum + entry.changes.length, 0),
    0,
  )

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent showCloseButton className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{client.name}</DialogTitle>
          <DialogDescription>
            {checkIns.length} {checkIns.length === 1 ? 'check-in' : 'check-ins'} · {totalChanges}{' '}
            {totalChanges === 1 ? 'change' : 'changes'}. Expand a category to review the details.
          </DialogDescription>
        </DialogHeader>

        <SegmentedControl
          value={comparisonMode}
          onChange={setComparisonMode}
          options={COMPARISON_OPTIONS}
          label="Compare changes against"
          className="w-2/3"
        />

        <div className="flex flex-col gap-3">
          {groups.map((group) => {
            const isExpanded = expanded[group.type] ?? false
            const groupChanges = group.entries.reduce((sum, entry) => sum + entry.changes.length, 0)
            return (
              <div key={group.type} className="rounded-md border">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`checkin-group-${group.type}`}
                  onClick={() =>
                    setExpanded((current) => ({ ...current, [group.type]: !isExpanded }))
                  }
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
                    className={cn(
                      'h-4 w-4 transition-transform duration-150',
                      isExpanded && 'rotate-180',
                    )}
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
                          isNoteSaving={updateNote.isPending}
                          onCoachNoteChange={({ checkInId, logType, entryIndex, coachNote }) =>
                            updateNote.mutate({ checkInId, logType, entryIndex, coachNote })
                          }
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
                          <p className="text-muted-foreground text-sm">
                            {entry.checkIn.coachNotes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => push(`Messaging ${client.name} is coming in Release 2`)}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            Message {client.name}
          </Button>
          <Button
            type="button"
            disabled={!hasUnreviewed || markReviewed.isPending}
            onClick={() =>
              markReviewed.mutate(
                { clientId: client.id },
                {
                  onSuccess: () => push('Check-ins marked as reviewed'),
                },
              )
            }
          >
            {markReviewed.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            )}
            Mark as reviewed
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
