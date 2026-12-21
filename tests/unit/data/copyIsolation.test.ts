import { beforeEach, describe, expect, it } from 'vitest'
import { getActivityLog } from '@/data/activityLog'
import {
  getAllCheckIns,
  getCheckIns,
  logCheckIn,
  markCheckInReviewed,
  updateCheckInItemCoachNote,
} from '@/data/checkIns'
import {
  createClient,
  getClientById,
  getClients,
  updateClientNotes,
  updateClientTags,
} from '@/data/clients'
import { getCurrentCoach, setToastPopupsEnabled, updateCoachProfile } from '@/data/coach'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import {
  assignPlanToClient,
  createPlanTemplate,
  getPlanTemplates,
  getPlansForClient,
  getPlansForCoach,
  updatePlan,
} from '@/data/plans'
import {
  addBodyMeasurement,
  addProgressPhoto,
  getBodyMeasurements,
  getProgressPhotos,
  updateBodyMeasurement,
  updateProgressPhoto,
} from '@/data/progress'
import { searchAll } from '@/data/search'
import {
  assignSubscriptionOfferToClient,
  checkAndArchiveExpiredPackages,
  createSubscriptionOffer,
  getClientPackage,
  getSubscriptionOffers,
  renewClientPackage,
  updateSubscriptionOffer,
} from '@/data/subscriptions'
import { getActiveToasts, getNotifications } from '@/data/toasts'
import type { Plan, WorkoutPlanContent } from '@/data/types'

function firstItem<T>(items: T[]): T {
  const item = items[0]
  if (item === undefined) {
    throw new Error('Expected at least one item')
  }
  return item
}

function requireValue<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error('Expected a value')
  }
  return value
}

function exerciseCount(plan: Plan | undefined): number {
  if (!plan || !('exercises' in plan.content)) {
    return 0
  }
  return plan.content.exercises.length
}

const offerId = 'c9a10000-0000-4000-8000-000000000001'

describe('copy isolation', () => {
  beforeEach(() => {
    resetDatabase()
  })

  describe('reads', () => {
    it('getClients returns copies', () => {
      const client = firstItem(getClients().clients)
      client.name = 'Changed'
      client.tags.push('Changed')
      const stored = getDatabase().clients.find((item) => item.id === ids['client-1'])
      expect(stored?.name).toBe('Aya Mansour')
      expect(stored?.tags).toEqual(['Weight Loss', 'New Client'])
    })

    it('getClientById returns a copy', () => {
      const client = requireValue(getClientById(ids['client-1']))
      client.coachNotes = 'Changed'
      const stored = getDatabase().clients.find((item) => item.id === ids['client-1'])
      expect(stored?.coachNotes).toBeUndefined()
    })

    it('getCurrentCoach returns a deep copy', () => {
      const coach = getCurrentCoach()
      coach.name = 'Changed'
      expect(getDatabase().coaches[0]?.name).toBe('Coach Maya')
    })

    it('plan reads return copies', () => {
      const template = firstItem(getPlanTemplates(ids['coach-1']))
      template.title = 'Changed'
      template.tags.push('Changed')
      if ('exercises' in template.content) {
        const exercise = template.content.exercises[0]
        if (exercise) exercise.name = 'Changed'
      }
      const reread = firstItem(getPlanTemplates(ids['coach-1']))
      if ('exercises' in reread.content) {
        expect(reread.content.exercises[0]?.name).toBe('Barbell Squat')
      }
      expect(exerciseCount(getDatabase().plans.find((plan) => plan.id === template.id))).toBe(3)

      const clientPlan = firstItem(getPlansForClient(ids['client-1']))
      clientPlan.title = 'Changed'
      expect(getDatabase().plans.find((plan) => plan.id === ids['plan-1'])?.title).toBe(
        'Full Body Foundation',
      )

      const coachPlan = firstItem(getPlansForCoach(ids['coach-1']))
      coachPlan.title = 'Changed'
      expect(getDatabase().plans.find((plan) => plan.id === coachPlan.id)?.title).not.toBe(
        'Changed',
      )
    })

    it('check-in reads return copies', () => {
      const checkIn = requireValue(
        getCheckIns(ids['client-1']).find((item) => item.id === ids['checkin-1']),
      )
      checkIn.reviewed = false
      checkIn.coachNotes = 'Changed'
      const stored = getDatabase().checkIns.find((item) => item.id === ids['checkin-1'])
      expect(stored?.reviewed).toBe(true)
      expect(stored?.coachNotes).toBe('Strong session, form good on squats.')

      const allCheckIn = requireValue(
        getAllCheckIns(ids['coach-1']).find((item) => item.id === ids['checkin-1']),
      )
      allCheckIn.coachNotes = 'Changed'
      expect(getDatabase().checkIns.find((item) => item.id === ids['checkin-1'])?.coachNotes).toBe(
        'Strong session, form good on squats.',
      )
    })

    it('progress reads return copies', () => {
      const photo = firstItem(getProgressPhotos(ids['client-1']))
      photo.imageUrl = 'Changed'
      expect(getDatabase().progressPhotos.find((item) => item.id === photo.id)?.imageUrl).not.toBe(
        'Changed',
      )

      const measurement = firstItem(getBodyMeasurements(ids['client-1']))
      measurement.waist = 999
      expect(
        getDatabase().bodyMeasurements.find((item) => item.id === measurement.id)?.waist,
      ).not.toBe(999)
    })

    it('subscription reads return copies', () => {
      const pkg = requireValue(getClientPackage(ids['client-1']))
      pkg.expiryDate = '1999-01-01'
      expect(
        getDatabase().clientPackages.find((item) => item.id === ids['package-1'])?.expiryDate,
      ).not.toBe('1999-01-01')

      const offer = firstItem(getSubscriptionOffers(ids['coach-1']))
      offer.title = 'Changed'
      expect(getDatabase().subscriptionOffers.find((item) => item.id === offer.id)?.title).not.toBe(
        'Changed',
      )
    })

    it('toast reads return copies', () => {
      const active = firstItem(getActiveToasts(ids['coach-1']))
      active.message = 'Changed'
      expect(getDatabase().toasts.find((item) => item.id === active.id)?.message).not.toBe(
        'Changed',
      )

      const notification = firstItem(getNotifications(ids['coach-1']))
      notification.message = 'Changed'
      expect(getDatabase().toasts.find((item) => item.id === notification.id)?.message).not.toBe(
        'Changed',
      )
    })

    it('getActivityLog returns copies', () => {
      const entry = firstItem(getActivityLog(ids['client-1']))
      entry.description = 'Changed'
      expect(getDatabase().activityLogs.find((item) => item.id === entry.id)?.description).not.toBe(
        'Changed',
      )
    })

    it('searchAll returns copies', () => {
      const client = firstItem(searchAll(ids['coach-1'], 'aya').clients)
      client.name = 'Changed'
      expect(getDatabase().clients.find((item) => item.id === client.id)?.name).not.toBe('Changed')

      const plan = firstItem(searchAll(ids['coach-1'], 'full body').plans)
      plan.title = 'Changed'
      expect(getDatabase().plans.find((item) => item.id === plan.id)?.title).not.toBe('Changed')

      const note = firstItem(searchAll(ids['coach-1'], 'assigned').notes)
      note.description = 'Changed'
      expect(getDatabase().activityLogs.find((item) => item.id === note.id)?.description).not.toBe(
        'Changed',
      )
    })
  })

  describe('mutation results', () => {
    it('coach mutations return copies', () => {
      const updated = updateCoachProfile(ids['coach-1'], {
        name: 'New Name',
        email: 'new@ares.test',
        bio: 'New bio',
        photoUrl: undefined,
      })
      if (!updated.success) throw new Error('Expected profile update to succeed')
      updated.data.name = 'Changed'
      expect(getDatabase().coaches[0]?.name).toBe('New Name')

      const toggled = setToastPopupsEnabled(ids['coach-1'], false)
      if (!toggled.success) throw new Error('Expected toast preference update to succeed')
      toggled.data.toastPopupsEnabled = true
      expect(getDatabase().coaches[0]?.toastPopupsEnabled).toBe(false)
    })

    it('client mutations return copies', () => {
      const created = createClient({
        name: 'New Client',
        phone: '+201000000099',
        email: 'new@example.test',
        tags: ['VIP'],
      })
      created.name = 'Changed'
      created.tags.push('Changed')
      const storedCreated = getDatabase().clients.find((client) => client.id === created.id)
      expect(storedCreated?.name).toBe('New Client')
      expect(storedCreated?.tags).toEqual(['VIP'])

      const tagged = updateClientTags(ids['client-1'], ['Strength'])
      if (!tagged.success) throw new Error('Expected tag update to succeed')
      tagged.data.tags.push('Changed')
      expect(getDatabase().clients.find((client) => client.id === ids['client-1'])?.tags).toEqual([
        'Strength',
      ])

      const noted = updateClientNotes(ids['client-1'], 'Private note')
      if (!noted.success) throw new Error('Expected note update to succeed')
      noted.data.coachNotes = 'Changed'
      expect(
        getDatabase().clients.find((client) => client.id === ids['client-1'])?.coachNotes,
      ).toBe('Private note')
    })

    it('plan mutations return copies', () => {
      const created = createPlanTemplate(
        ids['coach-1'],
        'workout',
        'New Template',
        'full body',
        null,
        ['Strength'],
        { exercises: [{ id: 'ex-1', name: 'Squat', targetSets: 3, targetReps: 10 }] },
      )
      created.title = 'Changed'
      created.tags.push('Changed')
      const storedCreated = getDatabase().plans.find((plan) => plan.id === created.id)
      expect(storedCreated?.title).toBe('New Template')
      expect(storedCreated?.tags).toEqual(['Strength'])
      expect(exerciseCount(storedCreated)).toBe(1)

      const content: WorkoutPlanContent = {
        exercises: [{ id: 'ex-2', name: 'Bench Press', targetSets: 3, targetReps: 10 }],
      }
      const updated = updatePlan(
        ids['template-workout'],
        'Updated Title',
        'full body',
        null,
        ['Strength'],
        content,
      )
      if (!updated.success) throw new Error('Expected plan update to succeed')
      updated.data.title = 'Changed'
      updated.data.tags.push('Changed')
      const storedUpdated = getDatabase().plans.find((plan) => plan.id === ids['template-workout'])
      expect(storedUpdated?.title).toBe('Updated Title')
      expect(storedUpdated?.tags).toEqual(['Strength'])
      expect(exerciseCount(storedUpdated)).toBe(1)

      const assigned = assignPlanToClient(
        ids['template-workout'],
        ids['client-1'],
        '2027-01-01',
        'weekly',
      )
      if (!assigned.success) throw new Error('Expected plan assignment to succeed')
      assigned.data.title = 'Changed'
      assigned.data.tags.push('Changed')
      if ('exercises' in assigned.data.content) {
        const exercise = assigned.data.content.exercises[0]
        if (exercise) exercise.name = 'Changed'
      }
      const storedAssigned = getDatabase().plans.find((plan) => plan.id === assigned.data.id)
      expect(storedAssigned?.title).toBe('Updated Title')
      expect(storedAssigned?.tags).toEqual(['Strength'])
      if (storedAssigned && 'exercises' in storedAssigned.content) {
        expect(storedAssigned.content.exercises[0]?.name).toBe('Bench Press')
      }

      const storedTemplate = getDatabase().plans.find((plan) => plan.id === ids['template-workout'])
      expect(storedAssigned?.tags).not.toBe(storedTemplate?.tags)
      storedAssigned?.tags.push('Changed')
      expect(storedTemplate?.tags).toEqual(['Strength'])
    })

    it('check-in mutations return copies', () => {
      const logged = logCheckIn(ids['client-1'], ids['plan-1'], {
        date: new Date().toISOString(),
        source: 'coach_manual',
        reviewed: true,
        coachNotes: 'Manual note',
      })
      logged.coachNotes = 'Changed'
      expect(getDatabase().checkIns.find((item) => item.id === logged.id)?.coachNotes).toBe(
        'Manual note',
      )

      const reviewed = markCheckInReviewed(ids['checkin-3'])
      if (!reviewed.success) throw new Error('Expected review to succeed')
      reviewed.data.reviewed = false
      expect(getDatabase().checkIns.find((item) => item.id === ids['checkin-3'])?.reviewed).toBe(
        true,
      )

      const noted = updateCheckInItemCoachNote(ids['checkin-1'], 'workout', 0, 'Great form')
      if (!noted.success) throw new Error('Expected item note update to succeed')
      const entry = requireValue(noted.data.workoutLog?.exercises[0])
      entry.coachNote = 'Changed'
      expect(
        getDatabase().checkIns.find((item) => item.id === ids['checkin-1'])?.workoutLog
          ?.exercises[0]?.coachNote,
      ).toBe('Great form')
    })

    it('progress mutations return copies', () => {
      const photo = addProgressPhoto(
        ids['client-1'],
        'data:image/png;base64,photo',
        '2026-12-01',
        'New photo',
      )
      photo.imageUrl = 'Changed'
      expect(getDatabase().progressPhotos.find((item) => item.id === photo.id)?.imageUrl).toBe(
        'data:image/png;base64,photo',
      )

      const measurement = addBodyMeasurement(ids['client-1'], { date: '2026-12-01', waist: 80 })
      measurement.waist = 999
      expect(getDatabase().bodyMeasurements.find((item) => item.id === measurement.id)?.waist).toBe(
        80,
      )

      const updatedMeasurement = updateBodyMeasurement(ids['measure-1'], {
        date: '2026-12-02',
        waist: 81,
      })
      if (!updatedMeasurement.success) throw new Error('Expected measurement update to succeed')
      updatedMeasurement.data.waist = 999
      expect(
        getDatabase().bodyMeasurements.find((item) => item.id === ids['measure-1'])?.waist,
      ).toBe(81)

      const updatedPhoto = updateProgressPhoto(ids['photo-1'], {
        imageUrl: 'new-url',
        date: '2026-12-02',
      })
      if (!updatedPhoto.success) throw new Error('Expected photo update to succeed')
      updatedPhoto.data.imageUrl = 'Changed'
      expect(
        getDatabase().progressPhotos.find((item) => item.id === ids['photo-1'])?.imageUrl,
      ).toBe('new-url')
    })

    it('subscription mutations return copies', () => {
      const renewed = renewClientPackage(ids['client-1'], '2099-01-01')
      if (!renewed.success) throw new Error('Expected renewal to succeed')
      renewed.data.client.name = 'Changed'
      renewed.data.package.expiryDate = '1999-01-01'
      const storedClient = getDatabase().clients.find((client) => client.id === ids['client-1'])
      const storedPackage = getDatabase().clientPackages.find(
        (item) => item.id === ids['package-1'],
      )
      expect(storedClient?.name).toBe('Aya Mansour')
      expect(storedPackage?.expiryDate).toBe('2099-01-01')

      const archived = firstItem(checkAndArchiveExpiredPackages(ids['coach-1']))
      archived.name = 'Changed'
      expect(getDatabase().clients.find((client) => client.id === archived.id)?.name).not.toBe(
        'Changed',
      )

      const created = createSubscriptionOffer(ids['coach-1'], {
        title: 'Test Offer',
        durationDays: 14,
        price: 99,
      })
      created.title = 'Changed'
      expect(getDatabase().subscriptionOffers.find((item) => item.id === created.id)?.title).toBe(
        'Test Offer',
      )

      const updated = updateSubscriptionOffer(offerId, { title: 'Updated Offer' })
      if (!updated.success) throw new Error('Expected offer update to succeed')
      updated.data.title = 'Changed'
      expect(getDatabase().subscriptionOffers.find((item) => item.id === offerId)?.title).toBe(
        'Updated Offer',
      )

      const assigned = assignSubscriptionOfferToClient(offerId, ids['client-1'])
      if (!assigned.success) throw new Error('Expected offer assignment to succeed')
      assigned.data.client.name = 'Changed'
      assigned.data.package.subscriptionOfferTitle = 'Changed'
      const storedAssignedClient = getDatabase().clients.find(
        (client) => client.id === ids['client-1'],
      )
      const storedAssignedPackage = getDatabase().clientPackages.find(
        (item) => item.id === ids['package-1'],
      )
      expect(storedAssignedClient?.name).toBe('Aya Mansour')
      expect(storedAssignedPackage?.subscriptionOfferTitle).toBe('Updated Offer')
    })
  })

  describe('mutation inputs', () => {
    it('createPlanTemplate copies its tags and content inputs', () => {
      const tags = ['Strength']
      const content: WorkoutPlanContent = {
        exercises: [{ id: 'ex-1', name: 'Squat', targetSets: 3, targetReps: 10 }],
      }
      const created = createPlanTemplate(
        ids['coach-1'],
        'workout',
        'Input Copy',
        'full body',
        null,
        tags,
        content,
      )
      tags.push('Changed')
      if ('exercises' in content) {
        content.exercises.push({ id: 'ex-2', name: 'Push-up', targetSets: 3, targetReps: 10 })
      }
      const stored = getDatabase().plans.find((plan) => plan.id === created.id)
      expect(stored?.tags).toEqual(['Strength'])
      expect(exerciseCount(stored)).toBe(1)
    })

    it('updatePlan copies its tags and content inputs', () => {
      const tags = ['Strength']
      const content: WorkoutPlanContent = {
        exercises: [{ id: 'ex-1', name: 'Squat', targetSets: 3, targetReps: 10 }],
      }
      const result = updatePlan(
        ids['template-workout'],
        'Input Copy',
        'full body',
        null,
        tags,
        content,
      )
      if (!result.success) throw new Error('Expected plan update to succeed')
      tags.push('Changed')
      if ('exercises' in content) {
        content.exercises.push({ id: 'ex-2', name: 'Push-up', targetSets: 3, targetReps: 10 })
      }
      const stored = getDatabase().plans.find((plan) => plan.id === ids['template-workout'])
      expect(stored?.tags).toEqual(['Strength'])
      expect(exerciseCount(stored)).toBe(1)
    })

    it('createClient and updateClientTags copy their tags inputs', () => {
      const clientTags = ['VIP']
      const created = createClient({
        name: 'Input Client',
        phone: '+201000000098',
        email: 'input@example.test',
        tags: clientTags,
      })
      clientTags.push('Changed')
      expect(getDatabase().clients.find((client) => client.id === created.id)?.tags).toEqual([
        'VIP',
      ])

      const updatedTags = ['Strength']
      updateClientTags(ids['client-1'], updatedTags)
      updatedTags.push('Changed')
      expect(getDatabase().clients.find((client) => client.id === ids['client-1'])?.tags).toEqual([
        'Strength',
      ])
    })

    it('logCheckIn copies its data input', () => {
      const data = {
        date: new Date().toISOString(),
        source: 'coach_manual' as const,
        reviewed: true,
        coachNotes: 'Input note',
        workoutLog: {
          exercises: [
            {
              name: 'Squat',
              status: 'as_planned' as const,
              timestamp: new Date().toISOString(),
            },
          ],
        },
      }
      const logged = logCheckIn(ids['client-1'], ids['plan-1'], data)
      data.coachNotes = 'Changed'
      data.workoutLog.exercises.push({
        name: 'Push-up',
        status: 'as_planned',
        timestamp: new Date().toISOString(),
      })
      const stored = getDatabase().checkIns.find((item) => item.id === logged.id)
      expect(stored?.coachNotes).toBe('Input note')
      expect(stored?.workoutLog?.exercises).toHaveLength(1)
    })
  })
})
