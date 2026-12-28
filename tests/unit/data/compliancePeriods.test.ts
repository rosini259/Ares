import { describe, expect, it } from 'vitest'
import { getDuePeriodKeys, periodKeyForDate } from '@/data/compliancePeriods'

describe('periodKeyForDate', () => {
  it('uses the local calendar day for daily plans', () => {
    expect(periodKeyForDate(new Date(2026, 11, 15, 9, 30), 'daily')).toBe('2026-12-15')
  })

  it('uses the Monday-start ISO week for weekly plans', () => {
    expect(periodKeyForDate(new Date(2026, 11, 13, 18), 'weekly')).toBe('2026-12-07')
    expect(periodKeyForDate(new Date(2026, 11, 14, 8), 'weekly')).toBe('2026-12-14')
    expect(periodKeyForDate(new Date(2026, 11, 20, 23), 'weekly')).toBe('2026-12-14')
  })

  it('uses the calendar month for monthly plans', () => {
    expect(periodKeyForDate(new Date(2026, 11, 15), 'monthly')).toBe('2026-12')
    expect(periodKeyForDate(new Date(2027, 0, 1), 'monthly')).toBe('2027-01')
  })
})

describe('getDuePeriodKeys', () => {
  it('lists every local calendar day touched by the range for daily plans', () => {
    const keys = getDuePeriodKeys(new Date(2026, 11, 9, 0), new Date(2026, 11, 15, 12), 'daily')
    expect(keys).toEqual([
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
    ])
  })

  it('lists each Monday-start week touched by the range for weekly plans', () => {
    const keys = getDuePeriodKeys(new Date(2026, 11, 9, 0), new Date(2026, 11, 15, 12), 'weekly')
    expect(keys).toEqual(['2026-12-07', '2026-12-14'])
  })

  it('lists each calendar month touched by the range for monthly plans', () => {
    const keys = getDuePeriodKeys(new Date(2026, 10, 16, 0), new Date(2026, 11, 15, 12), 'monthly')
    expect(keys).toEqual(['2026-11', '2026-12'])
  })

  it('returns no periods when the range is empty', () => {
    expect(
      getDuePeriodKeys(new Date(2026, 11, 16, 0), new Date(2026, 11, 15, 12), 'daily'),
    ).toEqual([])
  })

  it('lists each local day once across daylight-saving changes', () => {
    expect(new Date(2026, 3, 23).getTimezoneOffset()).not.toBe(
      new Date(2026, 3, 24).getTimezoneOffset(),
    )
    expect(new Date(2026, 9, 29).getTimezoneOffset()).not.toBe(
      new Date(2026, 9, 30).getTimezoneOffset(),
    )
    expect(getDuePeriodKeys(new Date(2026, 3, 23, 0), new Date(2026, 3, 25, 12), 'daily')).toEqual([
      '2026-04-23',
      '2026-04-24',
      '2026-04-25',
    ])
    expect(getDuePeriodKeys(new Date(2026, 9, 28, 0), new Date(2026, 9, 30, 12), 'daily')).toEqual([
      '2026-10-28',
      '2026-10-29',
      '2026-10-30',
    ])
  })
})
