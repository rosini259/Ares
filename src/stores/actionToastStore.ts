import { create } from 'zustand'

export interface ActionToastItem {
  id: string
  message: string
}

export interface ActionToastState {
  toasts: ActionToastItem[]
  push: (message: string) => void
  dismiss: (id: string) => void
  clear: () => void
}

export const useActionToastStore = create<ActionToastState>()((set) => ({
  toasts: [],
  push: (message) =>
    set((state) => ({
      toasts: [...state.toasts, { id: crypto.randomUUID(), message }],
    })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  clear: () => set({ toasts: [] }),
}))
