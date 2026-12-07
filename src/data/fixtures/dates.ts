export const DAY_MS = 86_400_000

export const now = new Date()
export const nowMs = now.getTime()

export function daysAgo(days: number): string {
  return new Date(nowMs - days * DAY_MS).toISOString()
}

export function daysFromNow(days: number): string {
  return new Date(nowMs + days * DAY_MS).toISOString()
}
