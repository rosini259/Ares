import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '@/data/fixtures'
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
    expect(getCoachSubscription('coach-1')).toBe('pro')
  })
})

describe('getClientPackage', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the package for a client', () => {
    const pkg = getClientPackage('client-1')
    expect(pkg?.clientId).toBe('client-1')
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
    checkAndArchiveExpiredPackages('coach-1')
    const result = renewClientPackage('client-4', '2026-12-31T00:00:00.000Z')
    expect(result.package.isActive).toBe(true)
    expect(result.package.expiryDate).toBe('2026-12-31T00:00:00.000Z')
    expect(result.client.isActive).toBe(true)
  })

  it('keeps client and package active states in sync', () => {
    checkAndArchiveExpiredPackages('coach-1')
    const { client, package: pkg } = renewClientPackage('client-4', '2026-12-31T00:00:00.000Z')
    expect(client.isActive).toBe(pkg.isActive)
  })
})

describe('checkAndArchiveExpiredPackages', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('archives clients whose package has expired', () => {
    const archived = checkAndArchiveExpiredPackages('coach-1')
    const ids = archived.map((c) => c.id)
    expect(ids).toContain('client-4')
    expect(ids).not.toContain('client-5')
    expect(getClientPackage('client-4')?.isActive).toBe(false)
  })

  it('does not archive clients with an active package', () => {
    checkAndArchiveExpiredPackages('coach-1')
    expect(getClientPackage('client-1')?.isActive).toBe(true)
  })
})
