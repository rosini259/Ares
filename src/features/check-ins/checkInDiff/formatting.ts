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

export function formatSignedDuration(seconds: number): string {
  return `${seconds < 0 ? '-' : '+'}${formatDuration(Math.abs(seconds))}`
}
