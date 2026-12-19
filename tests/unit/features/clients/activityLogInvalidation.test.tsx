import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { useArchiveClient } from '@/features/clients/hooks/useArchiveClient'
import { useCreateClient } from '@/features/clients/hooks/useCreateClient'
import { useReactivateClient } from '@/features/clients/hooks/useReactivateClient'
import { useUpdateClientNotes } from '@/features/clients/hooks/useUpdateClientNotes'
import { useUpdateClientTags } from '@/features/clients/hooks/useUpdateClientTags'
import { useAssignPlanToClient } from '@/features/plan-builder/hooks/useAssignPlanToClient'
import { useDeletePlan } from '@/features/plans/hooks/useDeletePlan'
import { useUpdatePlan } from '@/features/plans/hooks/useUpdatePlan'
import { useMarkCheckInReviewed } from '@/features/check-ins/hooks/useMarkCheckInReviewed'
import { useMarkClientCheckInsReviewed } from '@/features/check-ins/hooks/useMarkClientCheckInsReviewed'
import { useUpdateCheckInItemCoachNote } from '@/features/check-ins/hooks/useUpdateCheckInItemCoachNote'
import { useAddBodyMeasurement } from '@/features/progress/hooks/useAddBodyMeasurement'
import { useAddProgressPhoto } from '@/features/progress/hooks/useAddProgressPhoto'
import { useDeleteBodyMeasurement } from '@/features/progress/hooks/useDeleteBodyMeasurement'
import { useDeleteProgressPhoto } from '@/features/progress/hooks/useDeleteProgressPhoto'
import { useUpdateBodyMeasurement } from '@/features/progress/hooks/useUpdateBodyMeasurement'
import { useUpdateProgressPhoto } from '@/features/progress/hooks/useUpdateProgressPhoto'
import { useAssignSubscriptionOffer } from '@/features/subscriptions/hooks/useAssignSubscriptionOffer'
import { useRenewClientPackage } from '@/features/subscriptions/hooks/useRenewClientPackage'
import { useSyncCoachNotifications } from '@/features/notifications/hooks/useSyncCoachNotifications'
import { activityLogKeys } from '@/lib/queryKeys'

function createHarness() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidateSpy, wrapper }
}

type InvalidateSpy = ReturnType<typeof createHarness>['invalidateSpy']

function hasActivityInvalidation(invalidateSpy: InvalidateSpy): boolean {
  return invalidateSpy.mock.calls.some(
    ([filters]) => filters?.queryKey?.[0] === activityLogKeys.all[0],
  )
}

function hasActivityInvalidationFor(invalidateSpy: InvalidateSpy, clientId: string): boolean {
  const expected = JSON.stringify(activityLogKeys.forClient(clientId))
  return invalidateSpy.mock.calls.some(
    ([filters]) => JSON.stringify(filters?.queryKey) === expected,
  )
}

describe('activity log invalidation', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('invalidates the activity log for every client mutation', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        create: useCreateClient(),
        archive: useArchiveClient(),
        reactivate: useReactivateClient(),
        tags: useUpdateClientTags(),
        notes: useUpdateClientNotes(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.create.mutate({
        name: 'Activity Client',
        phone: '+201000000009',
        email: 'activity@example.test',
        tags: [],
      })
    })
    await waitFor(() => expect(result.current.create.isSuccess).toBe(true))
    const created = getDatabase().clients.find((client) => client.name === 'Activity Client')
    if (!created) {
      throw new Error('Expected the created client to be stored')
    }
    expect(hasActivityInvalidationFor(invalidateSpy, created.id)).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.archive.mutate(ids['client-1'])
    })
    await waitFor(() => expect(result.current.archive.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-1'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.reactivate.mutate(ids['client-1'])
    })
    await waitFor(() => expect(result.current.reactivate.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-1'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.tags.mutate({ clientId: ids['client-2'], tags: ['Recovery'] })
    })
    await waitFor(() => expect(result.current.tags.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-2'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.notes.mutate({ clientId: ids['client-2'], notes: 'Great progress' })
    })
    await waitFor(() => expect(result.current.notes.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-2'])).toBe(true)
  })

  it('does not invalidate the activity log when client updates fail', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        tags: useUpdateClientTags(),
        notes: useUpdateClientNotes(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.tags.mutate({ clientId: 'missing-client', tags: ['Recovery'] })
    })
    await waitFor(() => expect(result.current.tags.isSuccess).toBe(true))

    act(() => {
      result.current.notes.mutate({ clientId: 'missing-client', notes: 'Note' })
    })
    await waitFor(() => expect(result.current.notes.isSuccess).toBe(true))

    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)
  })

  it('invalidates the activity log for assigned plan edits, deletes and assignments', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        update: useUpdatePlan(),
        remove: useDeletePlan(),
        assign: useAssignPlanToClient(),
      }),
      { wrapper },
    )

    const clientPlan = getDatabase().plans.find(
      (plan) => plan.clientId === ids['client-3'] && plan.type === 'cardio',
    )
    if (!clientPlan) {
      throw new Error('Seed data has no cardio plan for client-3')
    }

    act(() => {
      result.current.update.mutate({
        planId: clientPlan.id,
        clientId: clientPlan.clientId,
        coachId: clientPlan.coachId,
        title: 'Renamed Cardio',
        subType: clientPlan.subType,
        subSubType: clientPlan.subSubType,
        tags: clientPlan.tags,
        content: clientPlan.content,
      })
    })
    await waitFor(() => expect(result.current.update.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.remove.mutate({
        planId: ids['plan-9'],
        clientId: ids['client-8'],
        coachId: ids['coach-1'],
      })
    })
    await waitFor(() => expect(result.current.remove.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-8'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.assign.mutate({
        planId: ids['template-workout'],
        clientId: ids['client-8'],
        checkpointDate: '2027-01-15',
        checkInFrequency: 'weekly',
      })
    })
    await waitFor(() => expect(result.current.assign.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-8'])).toBe(true)
  })

  it('does not invalidate any activity log for template edits or deletes', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        update: useUpdatePlan(),
        remove: useDeletePlan(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.update.mutate({
        planId: ids['template-cardio'],
        clientId: null,
        coachId: ids['coach-1'],
        title: 'Renamed Template',
        subType: 'HIIT',
        subSubType: null,
        tags: [],
        content: { exercises: [] },
      })
    })
    await waitFor(() => expect(result.current.update.isSuccess).toBe(true))
    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)

    act(() => {
      result.current.remove.mutate({
        planId: ids['template-nutrition'],
        clientId: null,
        coachId: ids['coach-1'],
      })
    })
    await waitFor(() => expect(result.current.remove.isSuccess).toBe(true))
    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)
  })

  it('does not invalidate the activity log when plan mutations fail', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        update: useUpdatePlan(),
        remove: useDeletePlan(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.update.mutate({
        planId: 'missing-plan',
        clientId: ids['client-1'],
        coachId: ids['coach-1'],
        title: 'Title',
        subType: null,
        subSubType: null,
        tags: [],
        content: { exercises: [] },
      })
    })
    await waitFor(() => expect(result.current.update.isSuccess).toBe(true))

    act(() => {
      result.current.remove.mutate({
        planId: 'missing-plan',
        clientId: ids['client-1'],
        coachId: ids['coach-1'],
      })
    })
    await waitFor(() => expect(result.current.remove.isSuccess).toBe(true))

    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)
  })

  it('invalidates the activity log for check-in review and coach note mutations', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        review: useMarkCheckInReviewed(),
        reviewAll: useMarkClientCheckInsReviewed(),
        note: useUpdateCheckInItemCoachNote(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.review.mutate({ checkInId: ids['checkin-3'], clientId: ids['client-1'] })
    })
    await waitFor(() => expect(result.current.review.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-1'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.reviewAll.mutate({ clientId: ids['client-1'] })
    })
    await waitFor(() => expect(result.current.reviewAll.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-1'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.note.mutate({
        checkInId: ids['checkin-3'],
        logType: 'workout',
        entryIndex: 0,
        coachNote: 'Watch the knees',
      })
    })
    await waitFor(() => expect(result.current.note.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-1'])).toBe(true)
  })

  it('does not invalidate the activity log for failed or no-op check-in mutations', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        review: useMarkCheckInReviewed(),
        reviewAll: useMarkClientCheckInsReviewed(),
        note: useUpdateCheckInItemCoachNote(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.review.mutate({ checkInId: 'missing-checkin', clientId: ids['client-1'] })
    })
    await waitFor(() => expect(result.current.review.isSuccess).toBe(true))

    act(() => {
      result.current.reviewAll.mutate({ clientId: ids['client-5'] })
    })
    await waitFor(() => expect(result.current.reviewAll.isSuccess).toBe(true))

    act(() => {
      result.current.note.mutate({
        checkInId: 'missing-checkin',
        logType: 'workout',
        entryIndex: 0,
        coachNote: 'No check-in',
      })
    })
    await waitFor(() => expect(result.current.note.isSuccess).toBe(true))

    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)
  })

  it('invalidates the activity log for progress photo and measurement mutations', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        addPhoto: useAddProgressPhoto(),
        updatePhoto: useUpdateProgressPhoto(),
        deletePhoto: useDeleteProgressPhoto(),
        addMeasurement: useAddBodyMeasurement(),
        updateMeasurement: useUpdateBodyMeasurement(),
        deleteMeasurement: useDeleteBodyMeasurement(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.addPhoto.mutate({
        clientId: ids['client-3'],
        imageUrl: '/fixtures/photos/new.jpg',
        date: '2026-08-01T00:00:00.000Z',
      })
    })
    await waitFor(() => expect(result.current.addPhoto.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)
    const photoId = getDatabase().progressPhotos.at(-1)?.id
    if (!photoId) {
      throw new Error('Expected the added photo to be stored')
    }

    invalidateSpy.mockClear()
    act(() => {
      result.current.updatePhoto.mutate({
        id: photoId,
        clientId: ids['client-3'],
        imageUrl: '/fixtures/photos/updated.jpg',
        date: '2026-08-02T00:00:00.000Z',
      })
    })
    await waitFor(() => expect(result.current.updatePhoto.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.deletePhoto.mutate({ id: photoId, clientId: ids['client-3'] })
    })
    await waitFor(() => expect(result.current.deletePhoto.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.addMeasurement.mutate({
        clientId: ids['client-3'],
        data: { date: '2026-08-01T00:00:00.000Z', waist: 74 },
      })
    })
    await waitFor(() => expect(result.current.addMeasurement.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)
    const measurementId = getDatabase().bodyMeasurements.at(-1)?.id
    if (!measurementId) {
      throw new Error('Expected the added measurement to be stored')
    }

    invalidateSpy.mockClear()
    act(() => {
      result.current.updateMeasurement.mutate({
        id: measurementId,
        clientId: ids['client-3'],
        data: { date: '2026-08-02T00:00:00.000Z', waist: 73 },
      })
    })
    await waitFor(() => expect(result.current.updateMeasurement.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.deleteMeasurement.mutate({ id: measurementId, clientId: ids['client-3'] })
    })
    await waitFor(() => expect(result.current.deleteMeasurement.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-3'])).toBe(true)
  })

  it('does not invalidate the activity log when progress mutations fail', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        updatePhoto: useUpdateProgressPhoto(),
        deletePhoto: useDeleteProgressPhoto(),
        updateMeasurement: useUpdateBodyMeasurement(),
        deleteMeasurement: useDeleteBodyMeasurement(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.updatePhoto.mutate({
        id: 'missing-photo',
        clientId: ids['client-3'],
        imageUrl: '/fixtures/photos/updated.jpg',
        date: '2026-08-02T00:00:00.000Z',
      })
      result.current.deletePhoto.mutate({ id: 'missing-photo', clientId: ids['client-3'] })
      result.current.updateMeasurement.mutate({
        id: 'missing-measurement',
        clientId: ids['client-3'],
        data: { date: '2026-08-02T00:00:00.000Z', waist: 73 },
      })
      result.current.deleteMeasurement.mutate({
        id: 'missing-measurement',
        clientId: ids['client-3'],
      })
    })
    await waitFor(() => {
      expect(result.current.deletePhoto.isSuccess).toBe(true)
      expect(result.current.deleteMeasurement.isSuccess).toBe(true)
    })
    expect(result.current.updatePhoto.isSuccess).toBe(true)
    expect(result.current.updateMeasurement.isSuccess).toBe(true)

    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)
  })

  it('invalidates the activity log for subscription renewal and offer assignment', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        renew: useRenewClientPackage(),
        assign: useAssignSubscriptionOffer(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.renew.mutate({
        clientId: ids['client-6'],
        newExpiryDate: '2027-02-01T00:00:00.000Z',
      })
    })
    await waitFor(() => expect(result.current.renew.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-6'])).toBe(true)

    invalidateSpy.mockClear()
    act(() => {
      result.current.assign.mutate({
        offerId: 'c9a10000-0000-4000-8000-000000000004',
        clientId: ids['client-6'],
        coachId: ids['coach-1'],
      })
    })
    await waitFor(() => expect(result.current.assign.isSuccess).toBe(true))
    expect(hasActivityInvalidationFor(invalidateSpy, ids['client-6'])).toBe(true)
  })

  it('does not invalidate the activity log when subscription mutations fail', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(
      () => ({
        renew: useRenewClientPackage(),
        assign: useAssignSubscriptionOffer(),
      }),
      { wrapper },
    )

    act(() => {
      result.current.renew.mutate({
        clientId: 'missing-client',
        newExpiryDate: '2027-02-01T00:00:00.000Z',
      })
    })
    await waitFor(() => expect(result.current.renew.isSuccess).toBe(true))

    act(() => {
      result.current.assign.mutate({
        offerId: 'missing-offer',
        clientId: ids['client-6'],
        coachId: ids['coach-1'],
      })
    })
    await waitFor(() => expect(result.current.assign.isSuccess).toBe(true))

    expect(hasActivityInvalidation(invalidateSpy)).toBe(false)
  })

  it('invalidates every activity log when the notification sweep runs', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useSyncCoachNotifications(), { wrapper })

    act(() => {
      result.current.mutate(ids['coach-1'])
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: activityLogKeys.all })
  })
})
