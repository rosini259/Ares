import { describe, expect, it, vi } from 'vitest'
import { formatDateOnly, formatSigned, startOfToday } from '@/lib/utils'

describe('formatSigned', () => {
  it('prefixes positive values with a plus', () => {
    expect(formatSigned(3)).toBe('+3')
  })

  it('prefixes negative values with a minus', () => {
    expect(formatSigned(-3)).toBe('-3')
  })

  it('treats zero as positive', () => {
    expect(formatSigned(0)).toBe('+0')
  })
})

describe('formatDateOnly', () => {
  it('returns the stored calendar date without timezone conversion', () => {
    expect(formatDateOnly('2026-12-28T00:00:00.000Z')).toBe('2026-12-28')
    expect(formatDateOnly('2026-08-01T23:30:00.000Z')).toBe('2026-08-01')
  })
})

describe('startOfToday', () => {
  it('returns local midnight of the current day', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-15T12:34:56'))
    const result = startOfToday()
    vi.useRealTimers()
    expect(result.getHours()).toBe(0)
    expect(result.getMinutes()).toBe(0)
    expect(result.getSeconds()).toBe(0)
    expect(result.getMilliseconds()).toBe(0)
    expect(result.getDate()).toBe(15)
  })

  it('returns a fresh object on each call', () => {
    const first = startOfToday()
    const second = startOfToday()
    expect(first).not.toBe(second)
  })
})
