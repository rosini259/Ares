import { beforeEach, describe, expect, it } from 'vitest'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { getActivityLog } from '@/data/activityLog'
import {
  archiveClient,
  createClient,
  reactivateClient,
  updateClientNotes,
  updateClientTags,
} from '@/data/clients'
import {
  assignPlanToClient,
  createPlanTemplate,
  deletePlan,
  getPlansForClient,
  updatePlan,
} from '@/data/plans'
import {
  logCheckIn,
  markCheckInReviewed,
  markClientCheckInsReviewed,
  updateCheckInItemCoachNote,
} from '@/data/checkIns'
import {
  addBodyMeasurement,
  addProgressPhoto,
  deleteBodyMeasurement,
  deleteProgressPhoto,
  updateBodyMeasurement,
  updateProgressPhoto,
} from '@/data/progress'
import {
  assignSubscriptionOfferToClient,
  checkAndArchiveExpiredPackages,
  getSubscriptionOffers,
  renewClientPackage,
} from '@/data/subscriptions'
import { formatDate } from '@/lib/utils'

function descriptions(clientId: string): string[] {
  return getActivityLog(clientId).map((entry) => entry.description)
}

function totalActivityEntries(): number {
  return getDatabase().activityLogs.length
}

function newestEntry(clientId: string) {
  return getActivityLog(clientId)[0]
}

describe('getActivityLog', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the client activity log, newest first', () => {
    const log = getActivityLog(ids['client-1'])
    expect(log).toHaveLength(3)
    const timestamps = log.map((entry) => new Date(entry.timestamp).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
  })

  it('returns an empty list when a client has no entries', () => {
    expect(getActivityLog(ids['client-3'])).toHaveLength(0)
  })

  it('records new entries with a UUID, an ISO timestamp and newest-first order', () => {
    const client = createClient({
      name: 'Activity Client',
      phone: '+201000000009',
      email: 'activity@example.test',
      tags: [],
    })
    const entry = newestEntry(client.id)
    expect(entry?.description).toBe('Client created')
    expect(entry?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    expect(new Date(entry?.timestamp ?? '').toISOString()).toBe(entry?.timestamp)
  })

  it('keeps each entry scoped to its own client', () => {
    const before = descriptions(ids['client-2'])
    archiveClient(ids['client-1'])
    expect(descriptions(ids['client-2'])).toEqual(before)
    expect(descriptions(ids['client-1'])[0]).toBe('Client archived')
  })
})

describe('activity log writes for client mutations', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('logs client creation', () => {
    const client = createClient({
      name: 'New Client',
      phone: '+201000000010',
      email: 'new@example.test',
      tags: ['VIP'],
    })
    expect(descriptions(client.id)).toEqual(['Client created'])
  })

  it('logs archiving and reactivating once per state change', () => {
    archiveClient(ids['client-1'])
    expect(newestEntry(ids['client-1'])?.description).toBe('Client archived')

    const afterArchive = totalActivityEntries()
    archiveClient(ids['client-1'])
    expect(totalActivityEntries()).toBe(afterArchive)

    reactivateClient(ids['client-1'])
    expect(newestEntry(ids['client-1'])?.description).toBe('Client reactivated')

    const afterReactivate = totalActivityEntries()
    reactivateClient(ids['client-1'])
    expect(totalActivityEntries()).toBe(afterReactivate)
  })

  it('writes nothing when archiving or reactivating a missing client', () => {
    const before = totalActivityEntries()
    archiveClient('missing-client')
    reactivateClient('missing-client')
    expect(totalActivityEntries()).toBe(before)
  })

  it('logs tag updates and cleared tags, skipping unchanged saves', () => {
    let result = updateClientTags(ids['client-3'], ['VIP', 'Recovery'])
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Client tags updated: VIP, Recovery')

    const afterUpdate = totalActivityEntries()
    updateClientTags(ids['client-3'], ['VIP', 'Recovery'])
    expect(totalActivityEntries()).toBe(afterUpdate)

    result = updateClientTags(ids['client-3'], [])
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Client tags cleared')
  })

  it('writes nothing when tag updates fail', () => {
    const before = totalActivityEntries()
    const result = updateClientTags('missing-client', ['VIP'])
    expect(result.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })

  it('logs coach note edits and clears, skipping unchanged saves', () => {
    let result = updateClientNotes(ids['client-3'], '  Focus on form  ')
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Coach notes updated')

    const afterUpdate = totalActivityEntries()
    updateClientNotes(ids['client-3'], 'Focus on form')
    expect(totalActivityEntries()).toBe(afterUpdate)

    result = updateClientNotes(ids['client-3'], '   ')
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Coach notes cleared')
  })

  it('writes nothing when the coach note update fails', () => {
    const before = totalActivityEntries()
    const result = updateClientNotes('missing-client', 'Note')
    expect(result.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })
})

describe('activity log writes for plan mutations', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('logs assigned plan creation with its type and title', () => {
    const result = assignPlanToClient(
      ids['template-workout'],
      ids['client-8'],
      '2027-01-15',
      'weekly',
    )
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-8'])?.description).toBe(
      'Workout plan "Full Body Foundation" assigned',
    )
  })

  it('logs assigned plan edits using the updated title', () => {
    const plan = getPlansForClient(ids['client-3'])[0]
    if (!plan) {
      throw new Error('Seed data has no assigned plan for client-3')
    }
    const result = updatePlan(
      plan.id,
      'Renamed Cardio',
      plan.subType,
      plan.subSubType,
      plan.tags,
      plan.content,
    )
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Cardio plan "Renamed Cardio" updated')
  })

  it('logs assigned plan deletion', () => {
    const result = deletePlan(ids['plan-9'])
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-8'])?.description).toBe('Workout plan "Home Program" deleted')
  })

  it('writes nothing for template creation, edits or deletion', () => {
    const before = totalActivityEntries()
    const template = createPlanTemplate(
      ids['coach-1'],
      'cardio',
      'Sprint Intervals',
      'HIIT',
      null,
      [],
      { exercises: [] },
    )
    const updated = updatePlan(template.id, 'Sprint Intervals v2', 'HIIT', null, [], {
      exercises: [],
    })
    const deleted = deletePlan(template.id)
    expect(updated.success).toBe(true)
    expect(deleted.success).toBe(true)
    expect(totalActivityEntries()).toBe(before)
  })

  it('writes nothing when a plan mutation fails', () => {
    const before = totalActivityEntries()
    const updated = updatePlan('missing-plan', 'Title', null, null, [], { exercises: [] })
    const deleted = deletePlan('missing-plan')
    const assigned = assignPlanToClient(ids['plan-1'], ids['client-8'], '2027-01-15', 'weekly')
    expect(updated.success).toBe(false)
    expect(deleted.success).toBe(false)
    expect(assigned.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })
})

describe('activity log writes for check-in mutations', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('logs a single reviewed check-in', () => {
    const result = markCheckInReviewed(ids['checkin-3'])
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-1'])?.description).toBe('Check-in reviewed')
  })

  it('writes nothing when reviewing a missing check-in', () => {
    const before = totalActivityEntries()
    const result = markCheckInReviewed('missing-checkin')
    expect(result.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })

  it('logs bulk review with the number of check-ins marked', () => {
    const marked = markClientCheckInsReviewed(ids['client-1'])
    expect(marked).toBe(2)
    expect(newestEntry(ids['client-1'])?.description).toBe('2 check-ins reviewed')

    const afterBulk = totalActivityEntries()
    expect(markClientCheckInsReviewed(ids['client-1'])).toBe(0)
    expect(totalActivityEntries()).toBe(afterBulk)
  })

  it('uses the singular wording for one reviewed check-in', () => {
    logCheckIn(ids['client-5'], ids['plan-5'], {
      date: new Date().toISOString(),
      source: 'client_submitted',
      reviewed: false,
    })
    expect(markClientCheckInsReviewed(ids['client-5'])).toBe(1)
    expect(newestEntry(ids['client-5'])?.description).toBe('1 check-in reviewed')
  })

  it('logs adding, updating and clearing a per-item coach note', () => {
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Watch the knees')
    expect(newestEntry(ids['client-1'])?.description).toBe(
      'Coach note added for "Barbell Squat" in Workout plan "Full Body Foundation"',
    )

    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Watch the knees more')
    expect(newestEntry(ids['client-1'])?.description).toBe(
      'Coach note updated for "Barbell Squat" in Workout plan "Full Body Foundation"',
    )

    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, '')
    expect(newestEntry(ids['client-1'])?.description).toBe(
      'Coach note cleared for "Barbell Squat" in Workout plan "Full Body Foundation"',
    )
  })

  it('skips unchanged coach notes and missing entries', () => {
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Watch the knees')
    const afterFirstNote = totalActivityEntries()
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Watch the knees')
    expect(totalActivityEntries()).toBe(afterFirstNote)

    const missingEntry = updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 99, 'No entry')
    expect(missingEntry.success).toBe(true)
    expect(totalActivityEntries()).toBe(afterFirstNote)

    const missingCheckIn = updateCheckInItemCoachNote(
      'missing-checkin',
      'workout',
      0,
      'No check-in',
    )
    expect(missingCheckIn.success).toBe(false)
    expect(totalActivityEntries()).toBe(afterFirstNote)
  })

  it('names nutrition meal items from the plan', () => {
    updateCheckInItemCoachNote(ids['checkin-4'], 'nutrition', 1, 'Too much rice')
    expect(newestEntry(ids['client-1'])?.description).toBe(
      'Coach note added for "Lunch" in Nutrition plan "Cutting Nutrition"',
    )
  })

  it('falls back to a generic item and check-in when the plan was deleted', () => {
    deletePlan(ids['plan-1'])
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Keep the chest up')
    expect(newestEntry(ids['client-1'])?.description).toBe(
      'Coach note added for a check-in item on a check-in',
    )
  })

  it('uses a free-form entry name when the plan was deleted', () => {
    deletePlan(ids['plan-1'])
    const checkIn = getDatabase().checkIns.find((candidate) => candidate.id === ids['checkin-3'])
    const entry = checkIn?.workoutLog?.exercises[0]
    if (!entry) {
      throw new Error('Seed check-in has no first workout entry')
    }
    entry.name = 'Custom Move'
    updateCheckInItemCoachNote(ids['checkin-3'], 'workout', 0, 'Keep the chest up')
    expect(newestEntry(ids['client-1'])?.description).toBe(
      'Coach note added for "Custom Move" on a check-in',
    )
  })
})

describe('activity log writes for progress mutations', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('logs adding, updating and deleting a progress photo', () => {
    const photo = addProgressPhoto(
      ids['client-3'],
      '/fixtures/photos/new.jpg',
      '2026-08-01T00:00:00.000Z',
    )
    expect(newestEntry(ids['client-3'])?.description).toBe('Progress photo added')

    const updated = updateProgressPhoto(photo.id, {
      imageUrl: '/fixtures/photos/updated.jpg',
      date: '2026-08-02T00:00:00.000Z',
    })
    expect(updated.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Progress photo updated')

    const deleted = deleteProgressPhoto(photo.id)
    expect(deleted.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Progress photo deleted')
  })

  it('writes nothing for missing photos and leaves the list untouched', () => {
    const before = totalActivityEntries()
    const photoCount = getDatabase().progressPhotos.length
    const updated = updateProgressPhoto('missing-photo', {
      imageUrl: '/fixtures/photos/new.jpg',
      date: '2026-08-01T00:00:00.000Z',
    })
    const deleted = deleteProgressPhoto('missing-photo')
    expect(updated.success).toBe(false)
    expect(deleted.success).toBe(false)
    expect(getDatabase().progressPhotos).toHaveLength(photoCount)
    expect(totalActivityEntries()).toBe(before)
  })

  it('logs adding, updating and deleting a body measurement', () => {
    const measurement = addBodyMeasurement(ids['client-3'], {
      date: '2026-08-01T00:00:00.000Z',
      waist: 74,
    })
    expect(newestEntry(ids['client-3'])?.description).toBe('Body measurement added')

    const updated = updateBodyMeasurement(measurement.id, {
      date: '2026-08-02T00:00:00.000Z',
      waist: 73,
    })
    expect(updated.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Body measurement updated')

    const deleted = deleteBodyMeasurement(measurement.id)
    expect(deleted.success).toBe(true)
    expect(newestEntry(ids['client-3'])?.description).toBe('Body measurement deleted')
  })

  it('writes nothing for missing measurements', () => {
    const before = totalActivityEntries()
    const updated = updateBodyMeasurement('missing-measurement', {
      date: '2026-08-01T00:00:00.000Z',
      waist: 74,
    })
    const deleted = deleteBodyMeasurement('missing-measurement')
    expect(updated.success).toBe(false)
    expect(deleted.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })
})

describe('activity log writes for subscription mutations', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('logs renewing a client package with the new expiry date', () => {
    const newExpiryDate = '2027-02-01T00:00:00.000Z'
    const result = renewClientPackage(ids['client-6'], newExpiryDate)
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-6'])?.description).toBe(
      `Package renewed until ${formatDate(newExpiryDate)}`,
    )
  })

  it('writes nothing when renewal fails', () => {
    const before = totalActivityEntries()
    const missingClient = renewClientPackage('missing-client', '2027-02-01T00:00:00.000Z')
    getDatabase().clientPackages = getDatabase().clientPackages.filter(
      (pkg) => pkg.clientId !== ids['client-6'],
    )
    const missingPackage = renewClientPackage(ids['client-6'], '2027-02-01T00:00:00.000Z')
    expect(missingClient.success).toBe(false)
    expect(missingPackage.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })

  it('logs archiving when the expiry sweep archives a client', () => {
    const before = totalActivityEntries()
    const archived = checkAndArchiveExpiredPackages(ids['coach-1'])
    expect(archived.map((client) => client.id)).toEqual([ids['client-4']])
    expect(newestEntry(ids['client-4'])?.description).toBe('Client archived')
    expect(totalActivityEntries()).toBe(before + 1)

    expect(checkAndArchiveExpiredPackages(ids['coach-1'])).toEqual([])
    expect(totalActivityEntries()).toBe(before + 1)
  })

  it('logs assigning an offer with its title', () => {
    const offer = getSubscriptionOffers(ids['coach-1']).find(
      (candidate) => candidate.id === 'c9a10000-0000-4000-8000-000000000004',
    )
    if (!offer) {
      throw new Error('Seed data has no expected subscription offer')
    }
    const result = assignSubscriptionOfferToClient(offer.id, ids['client-6'])
    expect(result.success).toBe(true)
    expect(newestEntry(ids['client-6'])?.description).toBe(`Offer "${offer.title}" assigned`)
  })

  it('writes nothing when assigning an offer fails', () => {
    const before = totalActivityEntries()
    const missingOffer = assignSubscriptionOfferToClient('missing-offer', ids['client-1'])
    const missingClient = assignSubscriptionOfferToClient(
      'c9a10000-0000-4000-8000-000000000001',
      'missing-client',
    )
    getDatabase().clientPackages = getDatabase().clientPackages.filter(
      (pkg) => pkg.clientId !== ids['client-1'],
    )
    const missingPackage = assignSubscriptionOfferToClient(
      'c9a10000-0000-4000-8000-000000000001',
      ids['client-1'],
    )
    expect(missingOffer.success).toBe(false)
    expect(missingClient.success).toBe(false)
    expect(missingPackage.success).toBe(false)
    expect(totalActivityEntries()).toBe(before)
  })
})
