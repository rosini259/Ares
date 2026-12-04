export function toDateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function futureDate(daysFromNow: number): string {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  return toDateInputValue(date)
}

export function firstOfNextMonth(): Date {
  const today = new Date()
  return new Date(today.getFullYear(), today.getMonth() + 1, 1)
}
