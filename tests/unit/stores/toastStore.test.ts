import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_VISIBLE_TOASTS, useToastStore } from '@/stores/toastStore'
import type { ToastItem } from '@/stores/toastStore'

function makeToast(id: string): ToastItem {
  return { id, message: `Message ${id}`, type: 'plan_overdue' }
}

function pushCount(count: number): void {
  for (let i = 1; i <= count; i += 1) {
    useToastStore.getState().push(makeToast(`toast-${i}`))
  }
}

describe('useToastStore', () => {
  beforeEach(() => {
    useToastStore.getState().clear()
  })

  it('shows toasts immediately until the visible cap is reached', () => {
    pushCount(MAX_VISIBLE_TOASTS)
    const state = useToastStore.getState()
    expect(state.visible).toHaveLength(MAX_VISIBLE_TOASTS)
    expect(state.pending).toHaveLength(0)
  })

  it('queues overflow toasts as pending', () => {
    pushCount(MAX_VISIBLE_TOASTS + 1)
    const state = useToastStore.getState()
    expect(state.visible).toHaveLength(MAX_VISIBLE_TOASTS)
    expect(state.pending.map((toast) => toast.id)).toEqual(['toast-6'])
  })

  it('dismiss promotes the next queued toast into the visible slot', () => {
    pushCount(MAX_VISIBLE_TOASTS + 1)
    useToastStore.getState().dismiss('toast-1')
    const state = useToastStore.getState()
    expect(state.visible.map((toast) => toast.id)).not.toContain('toast-1')
    expect(state.visible.map((toast) => toast.id)).toContain('toast-6')
    expect(state.pending).toHaveLength(0)
  })

  it('dismiss of a queued toast does not promote an already-visible duplicate', () => {
    pushCount(MAX_VISIBLE_TOASTS + 2)
    useToastStore.getState().dismiss('toast-7')
    const state = useToastStore.getState()
    expect(state.visible).toHaveLength(MAX_VISIBLE_TOASTS)
    expect(state.pending.map((toast) => toast.id)).toEqual(['toast-6'])
  })
})
