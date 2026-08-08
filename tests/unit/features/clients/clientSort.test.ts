import { describe, expect, it } from 'vitest'
import type { Client } from '@/data/types'
import { nextClientSort, sortClients } from '@/features/clients/clientSort'
import type { ClientSort } from '@/lib/queryKeys'

function makeClient(id: string, name: string, createdAt: string): Client {
  return {
    id,
    coachId: 'coach-1',
    name,
    phone: '+201000000001',
    email: 'test@example.test',
    isActive: true,
    tags: [],
    createdAt,
  }
}

const clients = [
  makeClient('1', 'Omar Haddad', '2026-01-03T00:00:00.000Z'),
  makeClient('2', 'Aya Mansour', '2026-01-01T00:00:00.000Z'),
  makeClient('3', 'Karim Nour', '2026-01-02T00:00:00.000Z'),
]

describe('sortClients', () => {
  it('sorts by name ascending, case-insensitive', () => {
    const result = sortClients(clients, { field: 'name', direction: 'asc' })
    expect(result.map((client) => client.name)).toEqual([
      'Aya Mansour',
      'Karim Nour',
      'Omar Haddad',
    ])
  })

  it('sorts by name descending', () => {
    const result = sortClients(clients, { field: 'name', direction: 'desc' })
    expect(result.map((client) => client.name)).toEqual([
      'Omar Haddad',
      'Karim Nour',
      'Aya Mansour',
    ])
  })

  it('sorts by createdAt ascending', () => {
    const result = sortClients(clients, { field: 'createdAt', direction: 'asc' })
    expect(result.map((client) => client.id)).toEqual(['2', '3', '1'])
  })

  it('sorts by createdAt descending', () => {
    const result = sortClients(clients, { field: 'createdAt', direction: 'desc' })
    expect(result.map((client) => client.id)).toEqual(['1', '3', '2'])
  })

  it('does not mutate the input array', () => {
    const copy = [...clients]
    sortClients(clients, { field: 'name', direction: 'asc' })
    expect(clients).toEqual(copy)
  })
})

describe('nextClientSort', () => {
  it('starts ascending when no sort is active', () => {
    expect(nextClientSort('name', null)).toEqual({ field: 'name', direction: 'asc' })
  })

  it('toggles to descending on the same field', () => {
    const current: ClientSort = { field: 'name', direction: 'asc' }
    expect(nextClientSort('name', current)).toEqual({ field: 'name', direction: 'desc' })
  })

  it('turns sorting off on the third click', () => {
    const current: ClientSort = { field: 'name', direction: 'desc' }
    expect(nextClientSort('name', current)).toBeNull()
  })

  it('starts ascending when switching to another field', () => {
    const current: ClientSort = { field: 'name', direction: 'desc' }
    expect(nextClientSort('createdAt', current)).toEqual({ field: 'createdAt', direction: 'asc' })
  })
})
