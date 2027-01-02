import i18next from 'i18next'
import { toLocalizedDigits } from '@/i18n/format'

export type CountUnit = 'rep' | 'set'
export type SharedUnit = 'kcal' | 'kg' | 'protein' | 'carbs' | 'fat'

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return toLocalizedDigits(`${minutes}:${rest.toString().padStart(2, '0')}`)
}

export function formatSignedDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10
  const abs = Math.abs(rounded)
  const text = Number.isInteger(abs) ? String(abs) : abs.toFixed(1)
  return toLocalizedDigits(`${rounded < 0 ? '-' : '+'}${text}`)
}

export function formatDeltaWithUnit(value: number, unit: string): string {
  return `${formatSignedDelta(value)} ${unit}`
}

export function unitLabel(unit: SharedUnit): string {
  return i18next.t(`checkIns:units.${unit}`)
}

export function countUnitLabel(unit: CountUnit, count: number): string {
  return i18next.t(`checkIns:units.${unit}`, { count })
}

export function formatCountDelta(
  current: number | undefined,
  base: number | undefined,
  unit: CountUnit | 'kcal',
): string | null {
  if (current === undefined || base === undefined) return null
  const delta = current - base
  if (delta === 0) return null
  const label = unit === 'kcal' ? unitLabel('kcal') : countUnitLabel(unit, Math.abs(delta))
  return formatDeltaWithUnit(delta, label)
}

export function formatSignedDuration(seconds: number): string {
  return `${seconds < 0 ? '-' : '+'}${formatDuration(Math.abs(seconds))}`
}
