import type { ReactElement } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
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
import type { CheckIn, Client, Plan } from '@/data/types'
import { useActionToastStore } from '@/stores/actionToastStore'
import { buildCheckInGroups, getLoggedChangedCount } from '../checkInGroups'
import type { ComparisonMode } from '../checkInDiff/types'
import { useMarkClientCheckInsReviewed } from '../hooks/useMarkClientCheckInsReviewed'
import { useUpdateCheckInItemCoachNote } from '../hooks/useUpdateCheckInItemCoachNote'
import { CheckInTypeGroupSection } from './CheckInTypeGroupSection'

const COMPARISON_OPTIONS: { value: ComparisonMode; label: string }[] = [
  { value: 'plan', label: 'Vs plan' },
  { value: 'previous', label: 'Vs previous' },
]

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
    () => buildCheckInGroups(checkIns, plansById, comparisonMode),
    [checkIns, plansById, comparisonMode],
  )
  const hasUnreviewed = checkIns.some((checkIn) => !checkIn.reviewed)
  const totalChanges = groups.reduce(
    (sum, group) =>
      sum +
      group.entries.reduce(
        (entrySum, entry) =>
          entrySum + (entry.plan ? entry.changes.length : getLoggedChangedCount(entry.checkIn)),
        0,
      ),
    0,
  )

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent showCloseButton className="dialog-scroll-body sm:max-w-lg">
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
          {groups.map((group) => (
            <CheckInTypeGroupSection
              key={group.type}
              group={group}
              isExpanded={expanded[group.type] ?? false}
              onToggle={() =>
                setExpanded((current) => ({ ...current, [group.type]: !current[group.type] }))
              }
              isNoteSaving={updateNote.isPending}
              onCoachNoteChange={(input) => updateNote.mutate(input)}
            />
          ))}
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
