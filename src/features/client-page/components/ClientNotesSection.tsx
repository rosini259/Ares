import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { Loader2, LockKeyhole, Save } from 'lucide-react'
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

function ReviewNotesBody({
  notes,
  isPending,
  isError,
  onRetry,
}: ReviewNotesBodyProps): ReactElement {
  if (isPending) {
    return (
      <div className="grid gap-3">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    )
  }
  if (isError) {
    return (
      <QueryErrorState message="Couldn't load review notes. Please try again." onRetry={onRetry} />
    )
  }
  if (notes.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">No notes written during check-in reviews yet.</p>
    )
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

export function ClientNotesSection({ client }: ClientNotesSectionProps): ReactElement {
  const checkInsQuery = useCheckIns(client.id)
  const plansQuery = usePlansForClient(client.id)
  const checkIns = checkInsQuery.data
  const plans = plansQuery.data
  const updateNotes = useUpdateClientNotes()
  const push = useActionToastStore((s) => s.push)
  const [draft, setDraft] = useState(client.coachNotes ?? client.intakeNotes ?? '')

  useEffect(() => {
    setDraft(client.coachNotes ?? client.intakeNotes ?? '')
  }, [client.coachNotes, client.intakeNotes])

  const dirty = draft.trim() !== (client.coachNotes ?? client.intakeNotes ?? '')

  function handleSave() {
    updateNotes.mutate(
      { clientId: client.id, notes: draft },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push('This client no longer exists')
            return
          }
          push('Note saved')
        },
      },
    )
  }

  const reviewNotes = collectReviewNotes(checkIns ?? [], plans)

  return (
    <div className="grid gap-6">
      <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
        <LockKeyhole className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        These notes are private and only visible to you.
      </p>

      <section aria-labelledby="notes-coach-heading">
        <h2 id="notes-coach-heading" className="font-heading mb-3 text-lg font-semibold">
          Coach notes
        </h2>
        <div className="bg-card grid gap-3 rounded-md border p-4">
          <div className="grid gap-1.5">
            <Label htmlFor="client-coach-notes">Private note about {client.name}</Label>
            <Textarea
              id="client-coach-notes"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write a private note about this client…"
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
              Save note
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="notes-review-heading">
        <h2 id="notes-review-heading" className="font-heading mb-3 text-lg font-semibold">
          From check-in reviews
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
