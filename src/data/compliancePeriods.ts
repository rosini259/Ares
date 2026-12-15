import type { CheckInFrequency } from './types'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function startOfLocalWeek(date: Date): Date {
  const start = startOfLocalDay(date)
  const daysSinceMonday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - daysSinceMonday)
  return start
}

function localMonthKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

export function periodKeyForDate(date: Date, frequency: CheckInFrequency): string {
  if (frequency === 'daily') {
    return localDayKey(date)
  }
  if (frequency === 'weekly') {
    return localDayKey(startOfLocalWeek(date))
  }
  return localMonthKey(date)
}

export function getDuePeriodKeys(start: Date, end: Date, frequency: CheckInFrequency): string[] {
  const keys: string[] = []
  if (start.getTime() > end.getTime()) {
    return keys
  }
  if (frequency === 'daily') {
    const cursor = startOfLocalDay(start)
    while (cursor.getTime() <= end.getTime()) {
      keys.push(localDayKey(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    return keys
  }
  if (frequency === 'weekly') {
    const cursor = startOfLocalWeek(start)
    while (cursor.getTime() <= end.getTime()) {
      keys.push(localDayKey(cursor))
      cursor.setDate(cursor.getDate() + 7)
    }
    return keys
  }
  let cursor = startOfLocalDay(start)
  cursor = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
  while (cursor.getTime() <= end.getTime()) {
    keys.push(localMonthKey(cursor))
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
  }
  return keys
}
