import { beforeEach, describe, expect, it } from 'vitest'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { updatePlan } from '@/data/plans'
import {
  dismissToast,
  getActiveToasts,
  getNotifications,
  syncCoachNotifications,
  toastIssueKey,
} from '@/data/toasts'

const TWO_DAYS_MS = 2 * 86_400_000

function twoDaysAgo(): string {
  return new Date(Date.now() - TWO_DAYS_MS).toISOString()
}

describe('getActiveToasts', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns only undismissed toasts, newest first', () => {
    const toasts = getActiveToasts(ids['coach-1'])
    expect(toasts.every((toast) => !toast.dismissed)).toBe(true)
    const timestamps = toasts.map((t) => new Date(t.createdAt).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
    expect(toasts.some((t) => t.type === 'plan_overdue')).toBe(true)
  })
})

describe('dismissToast', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('marks a toast as dismissed', () => {
    dismissToast(ids['toast-2'])
    const active = getActiveToasts(ids['coach-1'])
    expect(active.some((t) => t.id === ids['toast-2'])).toBe(false)
  })
})

describe('getNotifications', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns all toasts regardless of dismissed state', () => {
    const notifications = getNotifications(ids['coach-1'])
    expect(notifications.some((t) => t.dismissed)).toBe(true)
    expect(notifications).toHaveLength(6)
  })
})

describe('toastIssueKey', () => {
  it('keeps the same key for the same issue and separates plan types', () => {
    const base = {
      type: 'plan_overdue' as const,
      clientId: ids['client-1'],
      triggerDate: '2026-12-01T00:00:00.000Z',
    }
    expect(toastIssueKey({ ...base, planType: 'workout' })).toBe(
      toastIssueKey({ ...base, planType: 'workout' }),
    )
    expect(toastIssueKey({ ...base, planType: 'workout' })).not.toBe(
      toastIssueKey({ ...base, planType: 'nutrition' }),
    )
    expect(toastIssueKey({ ...base, planType: 'workout' })).not.toBe(toastIssueKey(base))
  })
})

describe('syncCoachNotifications', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('creates nothing when every seeded issue already has a toast', () => {
    syncCoachNotifications(ids['coach-1'])
    expect(getDatabase().toasts).toHaveLength(6)
  })

  it('creates one package_expired toast when an expired package is archived', () => {
    const expiryDate = twoDaysAgo()
    const database = getDatabase()
    const clientPackage = database.clientPackages.find((item) => item.id === ids['package-1'])
    if (!clientPackage) {
      throw new Error('Seed package-1 is missing')
    }
    clientPackage.expiryDate = expiryDate

    syncCoachNotifications(ids['coach-1'])

    const created = database.toasts.filter((toast) => toast.clientId === ids['client-1'])
    expect(created).toHaveLength(1)
    expect(created[0]).toMatchObject({
      type: 'package_expired',
      message: "Aya Mansour's package expired",
      triggerDate: expiryDate,
      dismissed: false,
    })
    expect(database.clients.find((client) => client.id === ids['client-1'])?.isActive).toBe(false)
  })

  it('creates one plan_overdue toast for an overdue active plan', () => {
    const checkpointDate = twoDaysAgo()
    const database = getDatabase()
    const plan = database.plans.find((item) => item.id === ids['plan-1'])
    if (!plan) {
      throw new Error('Seed plan-1 is missing')
    }
    plan.checkpointDate = checkpointDate

    syncCoachNotifications(ids['coach-1'])

    const created = database.toasts.filter((toast) => toast.clientId === ids['client-1'])
    expect(created).toHaveLength(1)
    expect(created[0]).toMatchObject({
      type: 'plan_overdue',
      planType: 'workout',
      message: "Aya Mansour's workout plan checkpoint is overdue",
      triggerDate: checkpointDate,
      dismissed: false,
    })
  })

  it('skips future checkpoints, templates and inactive plans', () => {
    const database = getDatabase()
    const template = database.plans.find((item) => item.id === ids['template-workout'])
    if (!template) {
      throw new Error('Seed template-workout is missing')
    }
    template.checkpointDate = twoDaysAgo()

    syncCoachNotifications(ids['coach-1'])

    const created = database.toasts.filter((toast) => toast.clientId === ids['client-1'])
    expect(created).toHaveLength(0)
  })

  it('creates no plan_overdue toast for an overdue inactive plan edited by the coach', () => {
    const database = getDatabase()
    const inactivePlan = database.plans.find((item) => item.id === ids['plan-10'])
    if (!inactivePlan) {
      throw new Error('Seed plan-10 is missing')
    }
    const before = database.toasts.length

    updatePlan(
      inactivePlan.id,
      inactivePlan.title,
      inactivePlan.subType,
      inactivePlan.subSubType,
      inactivePlan.tags,
      inactivePlan.content,
    )
    syncCoachNotifications(ids['coach-1'])

    expect(database.plans.find((item) => item.id === ids['plan-10'])?.isActive).toBe(false)
    const client1Toasts = database.toasts.filter((toast) => toast.clientId === ids['client-1'])
    expect(client1Toasts).toHaveLength(0)
    expect(database.toasts.length).toBe(before)
  })

  it('adds nothing on a second run', () => {
    const database = getDatabase()
    const expiryDate = twoDaysAgo()
    const clientPackage = database.clientPackages.find((item) => item.id === ids['package-1'])
    if (!clientPackage) {
      throw new Error('Seed package-1 is missing')
    }
    clientPackage.expiryDate = expiryDate
    const plan = database.plans.find((item) => item.id === ids['plan-1'])
    if (!plan) {
      throw new Error('Seed plan-1 is missing')
    }
    plan.checkpointDate = expiryDate

    syncCoachNotifications(ids['coach-1'])
    syncCoachNotifications(ids['coach-1'])

    expect(database.toasts).toHaveLength(8)
  })
})
