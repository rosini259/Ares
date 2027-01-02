import { useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { toLocalizedDigits } from '@/i18n/format'
import { cn } from '@/lib/utils'

const WEEKDAY_KEYS = [
  'common:datePicker.weekday0',
  'common:datePicker.weekday1',
  'common:datePicker.weekday2',
  'common:datePicker.weekday3',
  'common:datePicker.weekday4',
  'common:datePicker.weekday5',
  'common:datePicker.weekday6',
] as const

function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return null
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  return date
}

function formatDateInput(raw: string, isDeleting: boolean): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  const year = digits.slice(0, 4)
  if (digits.length < 4) {
    return digits
  }
  if (digits.length === 4) {
    return isDeleting ? year : `${year}-`
  }
  const month = digits.slice(4, 6)
  if (digits.length === 5) {
    return `${year}-${month}`
  }
  if (digits.length === 6) {
    return isDeleting ? `${year}-${month}` : `${year}-${month}-`
  }
  return `${year}-${month}-${digits.slice(6, 8)}`
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

interface CalendarCell {
  key: string
  date: Date | null
}

function buildDays(month: Date): CalendarCell[] {
  const first = startOfMonth(month)
  const leadDays = first.getDay()
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: CalendarCell[] = []
  const emptyKey = (slot: number) => `empty-${month.getFullYear()}-${month.getMonth()}-${slot}`
  for (let i = 0; i < leadDays; i += 1) {
    cells.push({ key: emptyKey(cells.length), date: null })
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(month.getFullYear(), month.getMonth(), day)
    cells.push({ key: date.toISOString(), date })
  }
  while (cells.length % 7 !== 0) {
    cells.push({ key: emptyKey(cells.length), date: null })
  }
  return cells
}

interface DatePickerProps {
  id: string
  value: string
  onChange: (value: string) => void
  ariaInvalid?: boolean
  ariaDescribedBy?: string
  minDate?: string
}

interface DateInputDraft {
  text: string
  baseValue: string
}

export function DatePicker({
  id,
  value,
  onChange,
  ariaInvalid,
  ariaDescribedBy,
  minDate,
}: DatePickerProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'ar' ? 'ar-EG' : undefined
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => (value ? new Date(`${value}T00:00:00`) : new Date()))
  const [draft, setDraft] = useState<DateInputDraft | null>(null)
  const textValue = draft && draft.baseValue === value ? draft.text : value
  const selectedDate = value ? new Date(`${value}T00:00:00`) : null
  const minDateDate = minDate ? new Date(`${minDate}T00:00:00`) : null

  function selectDay(date: Date) {
    setDraft(null)
    onChange(toISODate(date))
    setOpen(false)
  }

  function handleTextChange(raw: string) {
    const isDeleting = raw.length < textValue.length
    const formatted = formatDateInput(raw, isDeleting)
    if (formatted === '') {
      setDraft(null)
      onChange('')
      return
    }
    const parsed = parseISODate(formatted)
    if (parsed) {
      setDraft(null)
      onChange(toISODate(parsed))
      setMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1))
      return
    }
    setDraft({ text: formatted, baseValue: value })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          value={textValue}
          placeholder={t('common:datePicker.placeholder')}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          onChange={(event) => handleTextChange(event.target.value)}
          className="pe-10"
        />
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={t('common:datePicker.openCalendar')}
            aria-haspopup="dialog"
            className="focus-ring text-muted-foreground hover:text-foreground absolute end-0 top-0 flex h-9 w-10 items-center justify-center rounded-e-md transition-colors duration-150"
          >
            <CalendarIcon className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          </button>
        </PopoverTrigger>
      </div>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium" aria-live="polite">
              {month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
            </p>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setMonth((current) => addMonths(current, -1))}
                aria-label={t('common:datePicker.previousMonth')}
              >
                <ChevronLeft
                  className="h-4 w-4 rtl:rotate-180"
                  aria-hidden="true"
                  strokeWidth={1.5}
                />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setMonth((current) => addMonths(current, 1))}
                aria-label={t('common:datePicker.nextMonth')}
              >
                <ChevronRight
                  className="h-4 w-4 rtl:rotate-180"
                  aria-hidden="true"
                  strokeWidth={1.5}
                />
              </Button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_KEYS.map((key) => (
              <span key={key} className="text-muted-foreground text-xs font-medium">
                {t(key)}
              </span>
            ))}
          </div>

          <div
            role="grid"
            aria-label={t('common:datePicker.calendar')}
            className="mt-1 grid grid-cols-7 gap-1 text-center"
          >
            {buildDays(month).map((cell) => {
              const date = cell.date
              if (!date) {
                return <span key={cell.key} aria-hidden="true" />
              }
              const isSelected = selectedDate ? isSameDay(date, selectedDate) : false
              const isDisabled = minDateDate ? date < minDateDate : false
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => selectDay(date)}
                  disabled={isDisabled}
                  aria-label={date.toLocaleDateString(locale, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                  aria-pressed={isSelected}
                  className={cn(
                    'focus-ring grid h-8 w-8 place-items-center rounded-md text-sm transition-colors duration-150',
                    isSelected
                      ? 'bg-accent text-accent-foreground'
                      : 'hover:bg-muted hover:text-foreground text-foreground',
                    isDisabled &&
                      'text-muted-foreground/50 cursor-not-allowed hover:bg-transparent',
                  )}
                >
                  {toLocalizedDigits(String(date.getDate()))}
                </button>
              )
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
