import i18next from 'i18next'

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

export function isArabicLanguage(): boolean {
  return i18next.language === 'ar'
}

export function toLocalizedDigits(value: string): string {
  if (!isArabicLanguage()) return value
  return value.replace(/\d/g, (digit) => ARABIC_INDIC_DIGITS[Number(digit)] ?? digit)
}

export function formatNumber(value: number): string {
  return toLocalizedDigits(value.toLocaleString('en-US'))
}

export function formatDecimal(value: number): string {
  return toLocalizedDigits(String(value))
}
