import { describe, expect, it, vi } from 'vitest'
import { formatElapsed } from '@/lib/utils'

describe('formatElapsed', () => {
  it('returns today for a date less than an hour ago', () => {
    const iso = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    expect(formatElapsed(iso)).toBe('today')
  })

  it('returns hours ago for same-day past', () => {
    const iso = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
    expect(formatElapsed(iso)).toBe('5 hours ago')
  })

  it('returns 1 day ago for one day past', () => {
    const iso = new Date(Date.now() - 86_400_000).toISOString()
    expect(formatElapsed(iso)).toBe('1 day ago')
  })

  it('returns N days ago for multiple days past', () => {
    const iso = new Date(Date.now() - 3 * 86_400_000).toISOString()
    expect(formatElapsed(iso)).toBe('3 days ago')
  })

  it('returns in N days for future dates', () => {
    const iso = new Date(Date.now() + 2 * 86_400_000).toISOString()
    expect(formatElapsed(iso)).toBe('in 2 days')
  })

  it('returns empty string for invalid date', () => {
    expect(formatElapsed('not-a-date')).toBe('')
  })

  it('uses mocked time for deterministic days', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-15T12:00:00.000Z'))
    expect(formatElapsed('2026-01-13T12:00:00.000Z')).toBe('2 days ago')
    vi.useRealTimers()
  })
})
