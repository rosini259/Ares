import { useState } from 'react'
import { CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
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
import { formatDecimal } from '@/i18n/format'
import { useActionToastStore } from '@/stores/actionToastStore'
import { buildCheckInGroups, getLoggedChangedCount } from '../checkInGroups'
import type { ComparisonMode } from '../checkInDiff/types'
import { useMarkClientCheckInsReviewed } from '../hooks/useMarkClientCheckInsReviewed'
import { useUpdateCheckInItemCoachNote } from '../hooks/useUpdateCheckInItemCoachNote'
import { CheckInTypeGroupSection } from './CheckInTypeGroupSection'

const COMPARISON_VALUES: ComparisonMode[] = ['plan', 'previous']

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
}: ClientCheckInModalProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent showCloseButton className="dialog-scroll-body sm:max-w-lg">
        {open && <ClientCheckInContent client={client} checkIns={checkIns} plansById={plansById} />}
      </DialogContent>
    </Dialog>
  )
}

interface ClientCheckInContentProps {
  client: Client
  checkIns: CheckIn[]
  plansById: Map<string, Plan>
}

function ClientCheckInContent({ client, checkIns, plansById }: ClientCheckInContentProps) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('plan')
  const markReviewed = useMarkClientCheckInsReviewed()
  const updateNote = useUpdateCheckInItemCoachNote()
  const push = useActionToastStore((s) => s.push)
  const comparisonOptions = COMPARISON_VALUES.map((value) => ({
    value,
    label: value === 'plan' ? t('checkIns:modal.vsPlan') : t('checkIns:modal.vsPrevious'),
  }))

  const groups = buildCheckInGroups(checkIns, plansById, comparisonMode)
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
  const description = t('checkIns:modal.description', {
    checkIns: t('checkIns:counts.checkIns', {
      count: checkIns.length,
      value: formatDecimal(checkIns.length),
    }),
    changes: t('checkIns:counts.changes', {
      count: totalChanges,
      value: formatDecimal(totalChanges),
    }),
    hint: t('checkIns:modal.expandHint'),
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>{client.name}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <SegmentedControl
        value={comparisonMode}
        onChange={setComparisonMode}
        options={comparisonOptions}
        label={t('checkIns:modal.compareLabel')}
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
          onClick={() => push(t('checkIns:modal.messagePlaceholder', { name: client.name }))}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          {t('checkIns:modal.message', { name: client.name })}
        </Button>
        <Button
          type="button"
          disabled={!hasUnreviewed || markReviewed.isPending}
          onClick={() =>
            markReviewed.mutate(
              { clientId: client.id },
              {
                onSuccess: () => push(t('checkIns:checkInsMarkedReviewed')),
              },
            )
          }
        >
          {markReviewed.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          )}
          {t('checkIns:markAsReviewed')}
        </Button>
      </DialogFooter>
    </>
  )
}
