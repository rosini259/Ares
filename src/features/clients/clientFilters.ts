import type { Client } from '@/data/types'
import type { ClientStatus } from '@/lib/queryKeys'

export function filterClientsByStatus(clients: Client[], status: ClientStatus): Client[] {
  if (status === 'all') {
    return clients
  }
  const isActive = status === 'active'
  return clients.filter((client) => client.isActive === isActive)
}

export function filterClientsByTags(clients: Client[], tags: string[] = []): Client[] {
  if (tags.length === 0) {
    return clients
  }
  return clients.filter((client) => tags.every((tag) => client.tags.includes(tag)))
}
