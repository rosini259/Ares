import type { Client } from '@/data/types'
import type { ClientSort, ClientSortField } from '@/lib/queryKeys'

export function sortClients(clients: Client[], sort: ClientSort): Client[] {
  const factor = sort.direction === 'asc' ? 1 : -1
  return [...clients].sort((a, b) => {
    if (sort.field === 'name') {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) * factor
    }
    return a.createdAt.localeCompare(b.createdAt) * factor
  })
}

export function nextClientSort(
  field: ClientSortField,
  current: ClientSort | null,
): ClientSort | null {
  if (!current || current.field !== field) {
    return { field, direction: 'asc' }
  }
  if (current.direction === 'asc') {
    return { field, direction: 'desc' }
  }
  return null
}
