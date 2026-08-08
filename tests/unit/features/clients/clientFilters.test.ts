import { describe, expect, it } from 'vitest'
import type { Client } from '@/data/types'
import { filterClientsByStatus, filterClientsByTags } from '@/features/clients/clientFilters'

function makeClient(id: string, isActive: boolean): Client {
  return {
    id,
    coachId: 'coach-1',
    name: `Client ${id}`,
    phone: '+201000000001',
    email: 'test@example.test',
    isActive,
    tags: [],
    createdAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('filterClientsByStatus', () => {
  const clients = [makeClient('1', true), makeClient('2', false), makeClient('3', true)]

  it('returns only active clients for the active status', () => {
    expect(filterClientsByStatus(clients, 'active').map((client) => client.id)).toEqual(['1', '3'])
  })

  it('returns only archived clients for the archived status', () => {
    expect(filterClientsByStatus(clients, 'archived').map((client) => client.id)).toEqual(['2'])
  })

  it('returns every client for the all status', () => {
    expect(filterClientsByStatus(clients, 'all')).toHaveLength(3)
  })

  it('handles an empty list', () => {
    expect(filterClientsByStatus([], 'active')).toEqual([])
  })
})

describe('filterClientsByTags', () => {
  const taggedClients = [
    { ...makeClient('1', true), tags: ['Weight Loss', 'New Client'] },
    { ...makeClient('2', true), tags: ['New Client'] },
    { ...makeClient('3', true), tags: [] },
  ]

  it('returns every client when no tags are selected', () => {
    expect(filterClientsByTags(taggedClients, [])).toHaveLength(3)
  })

  it('keeps only clients sharing all selected tags (AND)', () => {
    expect(filterClientsByTags(taggedClients, ['New Client']).map((client) => client.id)).toEqual([
      '1',
      '2',
    ])
    expect(
      filterClientsByTags(taggedClients, ['Weight Loss', 'New Client']).map((client) => client.id),
    ).toEqual(['1'])
  })

  it('handles an empty list', () => {
    expect(filterClientsByTags([], ['VIP'])).toEqual([])
  })
})
