import { useState } from 'react'
import { Loader2, LockKeyhole, Save } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import type { CheckIn, Client, Plan } from '@/data/types'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { buildCheckInChanges } from '@/features/check-ins/checkInDiff/builders'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { useActionToastStore } from '@/stores/actionToastStore'
import { formatDate } from '@/lib/utils'
import { useUpdateClientNotes } from '@/features/clients/hooks/useUpdateClientNotes'

interface ReviewNote {
  id: string
  date: string
  item: string | null
  note: string
}

function collectReviewNotes(checkIns: CheckIn[], plans: Plan[] | undefined): ReviewNote[] {
  const plansById = new Map((plans ?? []).map((plan) => [plan.id, plan]))
  const notes: ReviewNote[] = []
  const ordered = [...checkIns].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  for (const [i, checkIn] of ordered.entries()) {
    const plan = plansById.get(checkIn.planId)
    if (!plan) {
      continue
    }
    const previousCheckIn = ordered[i + 1]
    for (const change of buildCheckInChanges(plan, checkIn, previousCheckIn)) {
      if (change.coachNote) {
        notes.push({
          id: `${checkIn.id}-${change.key}`,
          date: checkIn.date,
          item: change.name,
          note: change.coachNote,
        })
      }
    }
    if (checkIn.coachNotes) {
      notes.push({
        id: `${checkIn.id}-overall`,
        date: checkIn.date,
        item: null,
        note: checkIn.coachNotes,
      })
    }
  }
  return notes
}

interface ReviewNotesBodyProps {
  notes: ReviewNote[]
  isPending: boolean
  isError: boolean
  onRetry: () => void
}

function ReviewNotesBody({ notes, isPending, isError, onRetry }: ReviewNotesBodyProps) {
  const { t } = useTranslation()
  if (isPending) {
    return (
      <div className="grid gap-3">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    )
  }
  if (isError) {
    return <QueryErrorState message={t('clientPage:notes.loadError')} onRetry={onRetry} />
  }
  if (notes.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('clientPage:notes.empty')}</p>
  }
  return (
    <div className="grid gap-3">
      {notes.map((note) => (
        <div key={note.id} className="bg-card grid gap-1 rounded-md border p-4">
          <p className="text-sm">
            {note.item ? <span className="font-medium">{note.item}: </span> : null}
            {note.note}
          </p>
          <p className="text-muted-foreground text-xs">{formatDate(note.date)}</p>
        </div>
      ))}
    </div>
  )
}

interface ClientNotesSectionProps {
  client: Client
}

export function ClientNotesSection({ client }: ClientNotesSectionProps) {
  const { t } = useTranslation()
  const checkInsQuery = useCheckIns(client.id)
  const plansQuery = usePlansForClient(client.id)
  const checkIns = checkInsQuery.data
  const plans = plansQuery.data
  const updateNotes = useUpdateClientNotes()
  const push = useActionToastStore((s) => s.push)
  const [draft, setDraft] = useState<string | null>(null)
  const savedNotes = client.coachNotes ?? client.intakeNotes ?? ''
  const currentNotes = draft ?? savedNotes
  const dirty = currentNotes.trim() !== savedNotes

  function handleSave() {
    updateNotes.mutate(
      { clientId: client.id, notes: currentNotes },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('clientPage:notes.clientMissing'))
            return
          }
          setDraft(null)
          push(t('clientPage:notes.saved'))
        },
      },
    )
  }

  const reviewNotes = collectReviewNotes(checkIns ?? [], plans)

  return (
    <div className="grid gap-6">
      <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
        <LockKeyhole className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        {t('clientPage:notes.privacy')}
      </p>

      <section aria-labelledby="notes-coach-heading">
        <h2 id="notes-coach-heading" className="font-heading mb-3 text-lg font-semibold">
          {t('clientPage:notes.coachHeading')}
        </h2>
        <div className="bg-card grid gap-3 rounded-md border p-4">
          <div className="grid gap-1.5">
            <Label htmlFor="client-coach-notes">
              {t('clientPage:notes.privateNoteLabel', { name: client.name })}
            </Label>
            <Textarea
              id="client-coach-notes"
              value={currentNotes}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t('clientPage:notes.placeholder')}
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={!dirty || updateNotes.isPending}
              onClick={handleSave}
            >
              {updateNotes.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
              )}
              {t('clientPage:notes.save')}
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="notes-review-heading">
        <h2 id="notes-review-heading" className="font-heading mb-3 text-lg font-semibold">
          {t('clientPage:notes.fromReviewsHeading')}
        </h2>
        <ReviewNotesBody
          notes={reviewNotes}
          isPending={checkInsQuery.isPending || plansQuery.isPending}
          isError={checkInsQuery.isError || plansQuery.isError}
          onRetry={() => retryFailedQueries(checkInsQuery, plansQuery)}
        />
      </section>
    </div>
  )
}
