import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { getDatabase, resetDatabase } from '@/data/fixtures'
import { useAssignPlanToClient } from '@/features/plan-builder/hooks/useAssignPlanToClient'
import { useDeletePlan } from '@/features/plans/hooks/useDeletePlan'
import { useUpdatePlan } from '@/features/plans/hooks/useUpdatePlan'
import { checkInKeys, progressKeys } from '@/lib/queryKeys'

function createHarness() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidateSpy, wrapper }
}

function findTemplate() {
  const template = getDatabase().plans.find((plan) => plan.clientId === null)
  if (!template) {
    throw new Error('Seed data has no plan template')
  }
  return template
}

function findAssignedPlan() {
  const plan = getDatabase().plans.find((candidate) => candidate.clientId !== null)
  if (!plan) {
    throw new Error('Seed data has no assigned plan')
  }
  return plan
}

describe('plan mutation invalidation', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('invalidates compliance when a plan is edited', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useUpdatePlan(), { wrapper })
    const template = findTemplate()

    act(() => {
      result.current.mutate({
        planId: template.id,
        clientId: template.clientId,
        coachId: template.coachId,
        title: template.title,
        subType: template.subType,
        subSubType: template.subSubType,
        tags: template.tags,
        content: template.content,
      })
    })

    await waitFor(() => expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: progressKeys.all }))
  })

  it('invalidates compliance when a plan is deleted', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useDeletePlan(), { wrapper })
    const plan = findAssignedPlan()

    act(() => {
      result.current.mutate({ planId: plan.id, clientId: plan.clientId, coachId: plan.coachId })
    })

    await waitFor(() => expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: progressKeys.all }))
  })

  it('invalidates check-in queries when an assigned plan is deleted', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useDeletePlan(), { wrapper })
    const plan = findAssignedPlan()
    const clientId = plan.clientId
    if (!clientId) {
      throw new Error('Expected an assigned plan')
    }

    act(() => {
      result.current.mutate({ planId: plan.id, clientId, coachId: plan.coachId })
    })

    await waitFor(() => {
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: checkInKeys.forClient(clientId) })
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: checkInKeys.inbox(plan.coachId) })
    })
  })

  it('does not invalidate check-in queries when a template is deleted', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useDeletePlan(), { wrapper })
    const template = findTemplate()

    act(() => {
      result.current.mutate({
        planId: template.id,
        clientId: template.clientId,
        coachId: template.coachId,
      })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).not.toHaveBeenCalledWith({
      queryKey: checkInKeys.inbox(template.coachId),
    })
  })

  it('invalidates compliance when a plan is assigned', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useAssignPlanToClient(), { wrapper })
    const template = findTemplate()
    const client = getDatabase().clients.find((candidate) => candidate.isActive)
    if (!client) {
      throw new Error('Seed data has no active client')
    }

    act(() => {
      result.current.mutate({
        planId: template.id,
        clientId: client.id,
        checkpointDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
        checkInFrequency: 'weekly',
      })
    })

    await waitFor(() => expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: progressKeys.all }))
  })

  it('does not invalidate compliance when the edit fails', async () => {
    const { invalidateSpy, wrapper } = createHarness()
    const { result } = renderHook(() => useUpdatePlan(), { wrapper })
    const template = findTemplate()

    act(() => {
      result.current.mutate({
        planId: 'missing-plan',
        clientId: null,
        coachId: template.coachId,
        title: template.title,
        subType: template.subType,
        subSubType: template.subSubType,
        tags: template.tags,
        content: template.content,
      })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).not.toHaveBeenCalledWith({ queryKey: progressKeys.all })
  })
})
