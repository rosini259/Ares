import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import { searchAll } from '@/data/search'

describe('searchAll', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('matches clients by name', () => {
    const results = searchAll(ids['coach-1'], 'Omar')
    expect(results.clients.map((c) => c.name)).toContain('Omar Haddad')
  })

  it('matches clients by tag', () => {
    const results = searchAll(ids['coach-1'], 'VIP')
    expect(results.clients).toHaveLength(2)
  })

  it('matches plans by title', () => {
    const results = searchAll(ids['coach-1'], 'Hypertrophy')
    expect(results.plans.map((p) => p.title)).toContain('Hypertrophy Split')
  })

  it('matches activity log text', () => {
    const results = searchAll(ids['coach-1'], 'edited')
    expect(results.notes.map((n) => n.description)).toContain('Workout plan edited v2 → v3')
  })

  it('returns empty results for a blank query', () => {
    const results = searchAll(ids['coach-1'], '')
    expect(results).toEqual({ clients: [], plans: [], notes: [] })
  })
})
