import { create } from 'zustand'

export type ActionToastVariant = 'success' | 'error'

export interface ActionToastItem {
  id: string
  message: string
  variant: ActionToastVariant
}

export interface ActionToastState {
  toasts: ActionToastItem[]
  push: (message: string, variant?: ActionToastVariant) => void
  dismiss: (id: string) => void
  clear: () => void
}

export const useActionToastStore = create<ActionToastState>()((set) => ({
  toasts: [],
  push: (message, variant = 'success') =>
    set((state) => ({
      toasts: [...state.toasts, { id: crypto.randomUUID(), message, variant }],
    })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  clear: () => set({ toasts: [] }),
}))
