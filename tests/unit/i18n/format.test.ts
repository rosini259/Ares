import { afterEach, describe, expect, it, vi } from 'vitest'
import { switchLanguage } from '@/i18n/i18n'
import { formatDecimal, formatNumber, isArabicLanguage, toLocalizedDigits } from '@/i18n/format'
import {
  formatDate,
  formatDateOnly,
  formatDisplayDateOnly,
  formatElapsed,
  formatSigned,
  toDateInputValue,
} from '@/lib/utils'

describe('localized formatting', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps Western digits in English', () => {
    expect(isArabicLanguage()).toBe(false)
    expect(toLocalizedDigits('0123456789')).toBe('0123456789')
    expect(formatNumber(1234)).toBe('1,234')
    expect(formatDecimal(68.5)).toBe('68.5')
    expect(formatSigned(3)).toBe('+3')
    expect(formatSigned(-2.5)).toBe('-2.5')
  })

  it('formats numbers with Arabic-Indic digits in Arabic', async () => {
    await switchLanguage('ar')
    expect(isArabicLanguage()).toBe(true)
    expect(toLocalizedDigits('0123456789')).toBe('٠١٢٣٤٥٦٧٨٩')
    expect(formatNumber(1234)).toBe('١,٢٣٤')
    expect(formatDecimal(68.5)).toBe('٦٨.٥')
    expect(formatSigned(3)).toBe('+٣')
    expect(formatSigned(-2.5)).toBe('-٢.٥')
  })

  it('localizes displayed dates but keeps stored date values and inputs Western', async () => {
    await switchLanguage('ar')
    expect(formatDateOnly('2026-12-28T00:00:00.000Z')).toBe('2026-12-28')
    expect(toDateInputValue('2026-12-28T00:00:00.000Z')).toBe('2026-12-28')
    expect(formatDisplayDateOnly('2026-12-28T00:00:00.000Z')).toBe('٢٠٢٦-١٢-٢٨')
    expect(formatDate('2026-12-28T12:00:00')).toBe('٢٠٢٦-١٢-٢٨')
  })

  it('formats elapsed time in Arabic with plural rules and Arabic-Indic digits', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-15T12:00:00.000Z'))
    await switchLanguage('ar')

    expect(formatElapsed('2026-01-15T11:30:00.000Z')).toBe('اليوم')
    expect(formatElapsed('2026-01-15T10:00:00.000Z')).toBe('منذ ساعتين')
    expect(formatElapsed('2026-01-15T07:00:00.000Z')).toBe('منذ ٥ ساعات')
    expect(formatElapsed('2026-01-14T12:00:00.000Z')).toBe('منذ يوم واحد')
    expect(formatElapsed('2026-01-12T12:00:00.000Z')).toBe('منذ ٣ أيام')
    expect(formatElapsed('2026-01-04T12:00:00.000Z')).toBe('منذ ١١ يومًا')
    expect(formatElapsed('2026-01-17T12:00:00.000Z')).toBe('خلال يومين')
    expect(formatElapsed('2026-01-25T12:00:00.000Z')).toBe('خلال ١٠ أيام')
  })
})
