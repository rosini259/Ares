import { beforeEach, describe, expect, it } from 'vitest'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import {
  checkAndArchiveExpiredPackages,
  getClientPackage,
  getCoachSubscription,
  renewClientPackage,
} from '@/data/subscriptions'

describe('getCoachSubscription', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the seeded coach tier', () => {
    const result = getCoachSubscription(ids['coach-1'])
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('pro')
    }
  })

  it('fails with a typed result when the coach is missing', () => {
    const result = getCoachSubscription('missing-coach')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('coach_not_found')
    }
  })
})

describe('getClientPackage', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the package for a client', () => {
    const pkg = getClientPackage(ids['client-1'])
    expect(pkg?.clientId).toBe(ids['client-1'])
    expect(pkg?.isActive).toBe(true)
  })

  it('returns null when the client has no package', () => {
    expect(getClientPackage('unknown')).toBeNull()
  })
})

describe('renewClientPackage', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('renews the package and reactivates the client', () => {
    checkAndArchiveExpiredPackages(ids['coach-1'])
    const result = renewClientPackage(ids['client-4'], '2026-12-31T00:00:00.000Z')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.package.isActive).toBe(true)
      expect(result.data.package.expiryDate).toBe('2026-12-31T00:00:00.000Z')
      expect(result.data.client.isActive).toBe(true)
    }
  })

  it('keeps client and package active states in sync', () => {
    checkAndArchiveExpiredPackages(ids['coach-1'])
    const result = renewClientPackage(ids['client-4'], '2026-12-31T00:00:00.000Z')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.client.isActive).toBe(result.data.package.isActive)
    }
  })

  it('fails with a typed result when the client is missing', () => {
    const result = renewClientPackage('missing-client', '2026-12-31T00:00:00.000Z')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('client_not_found')
    }
  })

  it('fails with a typed result when the client has no package', () => {
    getDatabase().clientPackages = getDatabase().clientPackages.filter(
      (pkg) => pkg.clientId !== ids['client-1'],
    )
    const result = renewClientPackage(ids['client-1'], '2026-12-31T00:00:00.000Z')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('package_not_found')
    }
  })
})

describe('checkAndArchiveExpiredPackages', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('archives clients whose package has expired', () => {
    const archived = checkAndArchiveExpiredPackages(ids['coach-1'])
    const archivedIds = archived.map((c) => c.id)
    expect(archivedIds).toContain(ids['client-4'])
    expect(archivedIds).not.toContain(ids['client-5'])
    expect(getClientPackage(ids['client-4'])?.isActive).toBe(false)
  })

  it('does not archive clients with an active package', () => {
    checkAndArchiveExpiredPackages(ids['coach-1'])
    expect(getClientPackage(ids['client-1'])?.isActive).toBe(true)
  })
})
