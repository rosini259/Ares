import { useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { useTranslation } from 'react-i18next'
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

function CoachNoteEditor({ checkInId, change, onSave, isSaving }: CoachNoteEditorProps) {
  const { t } = useTranslation()
  const current = change.coachNote ?? ''
  const [draft, setDraft] = useState<string | null>(null)
  const value = draft ?? current

  const dirty = value.trim() !== current

  const handleSave = () => {
    onSave(value)
  }

  return (
    <div className="grid gap-1.5 pt-2">
      <Label
        htmlFor={`coach-note-${checkInId}-${change.key}`}
        className="text-muted-foreground text-xs"
      >
        {current ? t('checkIns:list.coachNoteSaved') : t('checkIns:list.coachNote')}
      </Label>
      <div className="flex items-start gap-2">
        <Textarea
          id={`coach-note-${checkInId}-${change.key}`}
          value={value}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t('checkIns:list.coachNotePlaceholder')}
          aria-label={t('checkIns:list.coachNoteAria', { name: change.name })}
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
          {t('checkIns:list.save')}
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
}: CheckInChangesListProps) {
  const { t } = useTranslation()
  if (changes.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('checkIns:allAsPlanned')}</p>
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
            {vsLastText && (
              <p className="text-muted-foreground">
                {t('checkIns:list.vsLast', { text: vsLastText })}
              </p>
            )}
            {change.notes && (
              <p className="text-muted-foreground">
                {t('checkIns:list.note', { notes: change.notes })}
              </p>
            )}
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
              <p className="text-muted-foreground">
                {t('checkIns:list.coachNoteDisplay', { note: change.coachNote })}
              </p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
