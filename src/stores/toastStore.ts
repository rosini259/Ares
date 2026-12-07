import { create } from 'zustand'
import type { ToastType } from '@/data/types'

export const MAX_VISIBLE_TOASTS = 5

export interface ToastItem {
  id: string
  message: string
  type: ToastType
}

export interface ToastState {
  visible: ToastItem[]
  pending: ToastItem[]
  push: (toast: ToastItem) => void
  dismiss: (id: string) => void
  clear: () => void
}

function promote(
  visible: ToastItem[],
  pending: ToastItem[],
): { visible: ToastItem[]; pending: ToastItem[] } {
  const nextVisible = [...visible]
  const nextPending = [...pending]
  while (nextVisible.length < MAX_VISIBLE_TOASTS && nextPending.length > 0) {
    const next = nextPending.shift()
    if (!next) break
    nextVisible.push(next)
  }
  return { visible: nextVisible, pending: nextPending }
}

export const useToastStore = create<ToastState>()((set) => ({
  visible: [],
  pending: [],
  push: (toast) => set((state) => promote([...state.visible], [...state.pending, toast])),
  dismiss: (id) =>
    set((state) => {
      const nextVisible = state.visible.filter((toast) => toast.id !== id)
      const nextPending = state.pending.filter((toast) => toast.id !== id)
      return promote(nextVisible, nextPending)
    }),
  clear: () => set({ visible: [], pending: [] }),
}))
