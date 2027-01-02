import { clsx, type ClassValue } from 'clsx'
import i18next from 'i18next'
import { twMerge } from 'tailwind-merge'
import { formatDecimal, toLocalizedDigits } from '@/i18n/format'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatSigned(value: number): string {
  return `${value >= 0 ? '+' : '-'}${formatDecimal(Math.abs(value))}`
}

export function startOfToday(): Date {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return formatDisplayDateOnly(iso)
  }
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return toLocalizedDigits(`${year}-${month}-${day}`)
}

// Date-only fields are stored with a UTC-midnight suffix; format them from the
// stored date string so local-time conversion cannot shift the day west of UTC.
export function formatDateOnly(iso: string): string {
  return iso.slice(0, 10)
}

export function formatDisplayDateOnly(iso: string): string {
  return toLocalizedDigits(formatDateOnly(iso))
}

export function formatElapsed(triggerDate: string): string {
  const trigger = new Date(triggerDate).getTime()
  if (Number.isNaN(trigger)) {
    return ''
  }
  const diffMs = Date.now() - trigger
  const dayMs = 86_400_000
  const hourMs = 3_600_000
  if (diffMs < 0) {
    const futureDays = Math.ceil(-diffMs / dayMs)
    if (futureDays === 0) return i18next.t('common:elapsed.today')
    return i18next.t('common:elapsed.inDays', {
      count: futureDays,
      value: formatDecimal(futureDays),
    })
  }
  const days = Math.floor(diffMs / dayMs)
  if (days === 0) {
    const hours = Math.floor(diffMs / hourMs)
    if (hours <= 0) return i18next.t('common:elapsed.today')
    return i18next.t('common:elapsed.hoursAgo', {
      count: hours,
      value: formatDecimal(hours),
    })
  }
  return i18next.t('common:elapsed.daysAgo', {
    count: days,
    value: formatDecimal(days),
  })
}

export function toDateInputValue(iso: string): string {
  return formatDateOnly(iso)
}

export function normalizeOptionalString(value: string | null | undefined): string | null {
  return value == null || value === '' ? null : value
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function normalizeComparable(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalizeComparable)
  }
  if (isRecord(value)) {
    const next: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value)) {
      if (item === undefined || item === '') {
        continue
      }
      next[key] = normalizeComparable(item)
    }
    return Object.keys(next)
      .sort()
      .reduce((acc: Record<string, unknown>, key) => {
        acc[key] = next[key]
        return acc
      }, {})
  }
  return value
}

export function isContentEqual(current: unknown, initial: unknown): boolean {
  return (
    JSON.stringify(normalizeComparable(current)) === JSON.stringify(normalizeComparable(initial))
  )
}
