import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function normalizeOptionalString(value: string | null | undefined): string | null {
  return value == null || value === '' ? null : value
}

function normalizeComparable(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalizeComparable)
  }
  if (value !== null && typeof value === 'object') {
    const next: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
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
