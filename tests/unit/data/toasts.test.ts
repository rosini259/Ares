import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import { dismissToast, getActiveToasts, getNotifications } from '@/data/toasts'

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
