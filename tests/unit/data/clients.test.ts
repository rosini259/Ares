import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import {
  archiveClient,
  createClient,
  getAllTags,
  getClientById,
  getClients,
  getCustomTags,
  getPresetTags,
  reactivateClient,
  updateClientNotes,
  updateClientTags,
} from '@/data/clients'

describe('getClients', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns all clients with pagination', () => {
    const { clients, total } = getClients(undefined, 1, 5)
    expect(clients).toHaveLength(5)
    expect(total).toBe(8)
  })

  it('matches clients by name', () => {
    const { clients } = getClients('Aya')
    expect(clients).toHaveLength(1)
    expect(clients[0]?.name).toBe('Aya Mansour')
  })

  it('matches clients by phone', () => {
    const { clients } = getClients('+201000000006')
    expect(clients).toHaveLength(1)
    expect(clients[0]?.name).toBe('Tarek Zaki')
  })

  it('matches clients by email', () => {
    const { clients } = getClients('tarek@example.test')
    expect(clients).toHaveLength(1)
    expect(clients[0]?.name).toBe('Tarek Zaki')
  })

  it('matches clients by tag', () => {
    const { clients } = getClients('VIP')
    expect(clients).toHaveLength(2)
  })

  it('matches clients by plan title', () => {
    const { clients } = getClients('Hypertrophy')
    expect(clients).toHaveLength(1)
    expect(clients[0]?.name).toBe('Omar Haddad')
  })

  it('matches clients by activity log text', () => {
    const { clients } = getClients('Progress photo')
    expect(clients).toHaveLength(1)
    expect(clients[0]?.name).toBe('Karim Nour')
  })

  it('returns empty results when nothing matches', () => {
    const { clients, total } = getClients('does-not-exist')
    expect(clients).toHaveLength(0)
    expect(total).toBe(0)
  })
})

describe('getClientById', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the matching client', () => {
    const client = getClientById(ids['client-1'])
    expect(client?.name).toBe('Aya Mansour')
  })

  it('returns null for an unknown id', () => {
    expect(getClientById('missing')).toBeNull()
  })
})

describe('createClient', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('creates an active client with the current coach', () => {
    const client = createClient({
      name: 'Nadine Adel',
      phone: '+201000000009',
      email: 'nadine@example.test',
      intakeNotes: 'Beginner',
      tags: ['New Client'],
    })
    expect(client.name).toBe('Nadine Adel')
    expect(client.coachId).toBe(ids['coach-1'])
    expect(client.isActive).toBe(true)
    expect(client.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    expect(client.createdAt).toBeTruthy()
    expect(getClientById(client.id)?.name).toBe('Nadine Adel')
  })
})

describe('archiveClient and reactivateClient', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('archives a client', () => {
    archiveClient(ids['client-1'])
    expect(getClientById(ids['client-1'])?.isActive).toBe(false)
  })

  it('reactivates an archived client', () => {
    archiveClient(ids['client-1'])
    reactivateClient(ids['client-1'])
    expect(getClientById(ids['client-1'])?.isActive).toBe(true)
  })
})

describe('updateClientTags', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('replaces the tags of a client', () => {
    const result = updateClientTags(ids['client-1'], ['VIP', 'Weight Loss'])
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.tags).toEqual(['VIP', 'Weight Loss'])
    }
    expect(getClientById(ids['client-1'])?.tags).toEqual(['VIP', 'Weight Loss'])
  })

  it('fails with a typed result when the client is missing', () => {
    const result = updateClientTags('missing-client', ['VIP'])
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('client_not_found')
    }
  })
})

describe('updateClientNotes', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('sets the coach-private note on a client', () => {
    const result = updateClientNotes(ids['client-1'], 'Prefers morning sessions.')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.coachNotes).toBe('Prefers morning sessions.')
    }
    expect(getClientById(ids['client-1'])?.coachNotes).toBe('Prefers morning sessions.')
  })

  it('clears the note when saving an empty string', () => {
    updateClientNotes(ids['client-1'], 'Existing note')
    const result = updateClientNotes(ids['client-1'], '   ')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.coachNotes).toBeUndefined()
    }
    expect(getClientById(ids['client-1'])?.coachNotes).toBeUndefined()
  })

  it('fails with a typed result when the client is missing', () => {
    const result = updateClientNotes('missing-client', 'Note')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('client_not_found')
    }
  })
})

describe('getPresetTags and getAllTags', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the preset tag list', () => {
    expect(getPresetTags()).toEqual([
      'Weight Loss',
      'Strength',
      'Nutrition-only',
      'VIP',
      'New Client',
    ])
  })

  it('merges preset and custom tags without duplicates', () => {
    const tags = getAllTags(ids['coach-1'])
    expect(tags).toContain('Weight Loss')
    expect(tags).toContain('Athlete')
    expect(tags.indexOf('Weight Loss')).toBe(tags.lastIndexOf('Weight Loss'))
  })
})

describe('custom tags', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('starts with no custom tags', () => {
    expect(getCustomTags(ids['coach-1'])).toEqual([])
  })

  it('registers an unknown tag when client tags are saved', () => {
    updateClientTags(ids['client-1'], ['Recovery'])
    expect(getCustomTags(ids['coach-1'])).toEqual(['Recovery'])
  })

  it('registers an unknown tag when a client is created', () => {
    createClient({
      name: 'Nadine Adel',
      phone: '+201000000009',
      email: 'nadine@example.test',
      tags: ['Beginner'],
    })
    expect(getCustomTags(ids['coach-1'])).toEqual(['Beginner'])
  })

  it('never registers a preset tag', () => {
    updateClientTags(ids['client-1'], ['VIP', 'Weight Loss'])
    expect(getCustomTags(ids['coach-1'])).toEqual([])
  })

  it('skips a custom tag it already knows, ignoring case', () => {
    updateClientTags(ids['client-1'], ['Recovery'])
    updateClientTags(ids['client-1'], ['recovery', 'Mobility'])
    expect(getCustomTags(ids['coach-1'])).toEqual(['Recovery', 'Mobility'])
  })

  it('trims tags, drops blanks and dedupes the saved list', () => {
    const result = updateClientTags(ids['client-1'], [
      '  Mobility  ',
      '',
      '   ',
      'mobility',
      'Recovery',
    ])
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.tags).toEqual(['Mobility', 'Recovery'])
    }
    expect(getClientById(ids['client-1'])?.tags).toEqual(['Mobility', 'Recovery'])
    expect(getCustomTags(ids['coach-1'])).toEqual(['Mobility', 'Recovery'])
  })

  it('lists presets, then custom tags, then tags only in use', () => {
    updateClientTags(ids['client-1'], ['Recovery'])
    const tags = getAllTags(ids['coach-1'])
    expect(tags.slice(0, 5)).toEqual(getPresetTags())
    expect(tags.indexOf('Recovery')).toBe(5)
    expect(tags.indexOf('Athlete')).toBeGreaterThan(tags.indexOf('Recovery'))
  })

  it('dedupes case-insensitively across every source', () => {
    updateClientTags(ids['client-1'], ['weight loss'])
    const tags = getAllTags(ids['coach-1'])
    const weightLoss = tags.filter((tag) => tag.toLowerCase() === 'weight loss')
    expect(weightLoss).toEqual(['Weight Loss'])
  })
})
