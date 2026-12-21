export function firstItem<T>(items: T[]): T {
  const item = items[0]
  if (item === undefined) {
    throw new Error('Expected at least one item')
  }
  return item
}

export function requireValue<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error('Expected a value')
  }
  return value
}
