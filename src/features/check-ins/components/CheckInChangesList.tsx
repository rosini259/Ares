import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { CheckInChange } from '../checkInDiff/types'

interface CoachNoteEditorProps {
  checkInId: string
  change: CheckInChange
  onSave: (note: string) => void
  isSaving: boolean
}

function CoachNoteEditor({
  checkInId,
  change,
  onSave,
  isSaving,
}: CoachNoteEditorProps): ReactElement {
  const current = change.coachNote ?? ''
  const [value, setValue] = useState(current)
  const [optimisticBaseline, setOptimisticBaseline] = useState(current)

  useEffect(() => {
    setValue(current)
    setOptimisticBaseline(current)
  }, [current])

  const dirty = value.trim() !== optimisticBaseline

  const handleSave = () => {
    setOptimisticBaseline(value.trim())
    onSave(value)
  }

  return (
    <div className="grid gap-1.5 pt-2">
      <Label
        htmlFor={`coach-note-${checkInId}-${change.key}`}
        className="text-muted-foreground text-xs"
      >
        {optimisticBaseline ? 'Coach note (saved)' : 'Coach note'}
      </Label>
      <div className="flex items-start gap-2">
        <Textarea
          id={`coach-note-${checkInId}-${change.key}`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Private note on this change"
          aria-label={`Coach note on ${change.name}`}
          className="min-h-10 text-sm"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!dirty || isSaving}
          onClick={handleSave}
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" strokeWidth={1.5} />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
          )}
          Save
        </Button>
      </div>
    </div>
  )
}

interface CheckInChangesListProps {
  changes: CheckInChange[]
  checkInId?: string
  vsLast?: Record<string, string>
  onCoachNoteChange?: (input: {
    checkInId: string
    logType: CheckInChange['logType']
    entryIndex: number
    coachNote: string
  }) => void
  isNoteSaving?: boolean
}

export function CheckInChangesList({
  changes,
  checkInId,
  vsLast,
  onCoachNoteChange,
  isNoteSaving = false,
}: CheckInChangesListProps): ReactElement {
  if (changes.length === 0) {
    return <p className="text-muted-foreground text-sm">All items as planned.</p>
  }
  return (
    <ul className="divide-y rounded-md border">
      {changes.map((change) => {
        const vsLastText = checkInId && vsLast ? vsLast[`${checkInId}:${change.key}`] : undefined
        return (
          <li key={change.key} className="grid gap-1 px-3 py-2 text-sm">
            <span className="flex items-center gap-2 font-medium">
              <span aria-hidden="true" className="text-accent-text">
                •
              </span>
              <span className={change.existsInPlan ? '' : 'text-muted-foreground italic'}>
                {change.name}
              </span>
            </span>
            {change.change && <p>{change.change}</p>}
            {vsLastText && <p className="text-muted-foreground">vs last session: {vsLastText}</p>}
            {change.notes && <p className="text-muted-foreground">Note: {change.notes}</p>}
            {onCoachNoteChange && checkInId ? (
              <CoachNoteEditor
                checkInId={checkInId}
                change={change}
                isSaving={isNoteSaving}
                onSave={(note) =>
                  onCoachNoteChange({
                    checkInId,
                    logType: change.logType,
                    entryIndex: change.entryIndex,
                    coachNote: note,
                  })
                }
              />
            ) : change.coachNote ? (
              <p className="text-muted-foreground">Coach note: {change.coachNote}</p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
