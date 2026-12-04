import { beforeEach, describe, expect, it } from 'vitest'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import {
  assignSubscriptionOfferToClient,
  checkAndArchiveExpiredPackages,
  createSubscriptionOffer,
  deleteSubscriptionOffer,
  getClientPackage,
  getCoachSubscription,
  getSubscriptionOffers,
  renewClientPackage,
  updateSubscriptionOffer,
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

describe('getSubscriptionOffers', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the coach offers newest first', () => {
    const offers = getSubscriptionOffers(ids['coach-1'])
    expect(offers).toHaveLength(5)
    const timestamps = offers.map((offer) => new Date(offer.createdAt).getTime())
    expect(timestamps).toEqual([...timestamps].sort((a, b) => b - a))
  })

  it('scopes offers to the requesting coach', () => {
    expect(getSubscriptionOffers('other-coach')).toEqual([])
  })
})

describe('createSubscriptionOffer', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('adds the offer with a generated id and the coach id', () => {
    const offer = createSubscriptionOffer(ids['coach-1'], {
      title: 'Starter Week',
      durationDays: 7,
      price: 39,
      description: 'Entry offer',
    })
    expect(offer.id).not.toHaveLength(0)
    expect(offer.coachId).toBe(ids['coach-1'])
    expect(offer.title).toBe('Starter Week')
  })

  it('lists the new offer first because it is the newest', () => {
    const offer = createSubscriptionOffer(ids['coach-1'], {
      title: 'Starter Week',
      durationDays: 7,
      price: 39,
    })
    expect(getSubscriptionOffers(ids['coach-1'])[0]?.id).toBe(offer.id)
  })
})

describe('updateSubscriptionOffer', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('updates only the provided fields', () => {
    const result = updateSubscriptionOffer('c9a10000-0000-4000-8000-000000000001', {
      title: 'Weekly Kickstart Plus',
      price: 59,
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.title).toBe('Weekly Kickstart Plus')
      expect(result.data.price).toBe(59)
      expect(result.data.durationDays).toBe(7)
    }
  })

  it('fails with a typed result when the offer is missing', () => {
    const result = updateSubscriptionOffer('missing-offer', { title: 'Nope' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('offer_not_found')
    }
  })
})

describe('deleteSubscriptionOffer', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('removes the offer and leaves assigned packages untouched', () => {
    const before = getClientPackage(ids['client-1'])
    const result = deleteSubscriptionOffer('c9a10000-0000-4000-8000-000000000001')
    expect(result.success).toBe(true)
    expect(getSubscriptionOffers(ids['coach-1'])).toHaveLength(4)
    expect(getClientPackage(ids['client-1'])).toEqual(before)
  })

  it('fails with a typed result when the offer is missing', () => {
    const result = deleteSubscriptionOffer('missing-offer')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('offer_not_found')
    }
  })
})

describe('assignSubscriptionOfferToClient', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('renews the package from the offer duration and reactivates the client', () => {
    checkAndArchiveExpiredPackages(ids['coach-1'])
    expect(getClientPackage(ids['client-4'])?.isActive).toBe(false)

    const result = assignSubscriptionOfferToClient(
      'c9a10000-0000-4000-8000-000000000002',
      ids['client-4'],
    )
    expect(result.success).toBe(true)
    if (result.success) {
      const expectedExpiry = Date.now() + 30 * 86_400_000
      expect(result.data.client.isActive).toBe(true)
      expect(result.data.package.isActive).toBe(true)
      expect(
        Math.abs(new Date(result.data.package.expiryDate).getTime() - expectedExpiry),
      ).toBeLessThan(10_000)
      expect(result.data.package.subscriptionOfferId).toBe('c9a10000-0000-4000-8000-000000000002')
      expect(result.data.package.subscriptionOfferTitle).toBe('Monthly Standard')
    }
  })

  it('records the offer title on the package as an audit trail', () => {
    const result = assignSubscriptionOfferToClient(
      'c9a10000-0000-4000-8000-000000000004',
      ids['client-1'],
    )
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.package.subscriptionOfferTitle).toBe('3-Month Transformation')
    }
  })

  it('fails with a typed result when the offer is missing', () => {
    const result = assignSubscriptionOfferToClient('missing-offer', ids['client-1'])
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('offer_not_found')
    }
  })

  it('fails with a typed result when the client is missing', () => {
    const result = assignSubscriptionOfferToClient(
      'c9a10000-0000-4000-8000-000000000001',
      'missing-client',
    )
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('client_not_found')
    }
  })

  it('fails with a typed result when the client has no package', () => {
    getDatabase().clientPackages = getDatabase().clientPackages.filter(
      (pkg) => pkg.clientId !== ids['client-1'],
    )
    const result = assignSubscriptionOfferToClient(
      'c9a10000-0000-4000-8000-000000000001',
      ids['client-1'],
    )
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.reason).toBe('package_not_found')
    }
  })
})
