export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${rest.toString().padStart(2, '0')}`
}

export function formatSignedDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10
  const abs = Math.abs(rounded)
  const text = Number.isInteger(abs) ? String(abs) : abs.toFixed(1)
  return `${rounded < 0 ? '-' : '+'}${text}`
}

export function formatDeltaWithUnit(value: number, unit: string): string {
  return `${formatSignedDelta(value)} ${unit}`
}

export function formatCountDelta(
  current: number | undefined,
  base: number | undefined,
  singular: string,
  plural: string,
): string | null {
  if (current === undefined || base === undefined) return null
  const delta = current - base
  if (delta === 0) return null
  return formatDeltaWithUnit(delta, Math.abs(delta) === 1 ? singular : plural)
}

export function formatSignedDuration(seconds: number): string {
  return `${seconds < 0 ? '-' : '+'}${formatDuration(Math.abs(seconds))}`
}
