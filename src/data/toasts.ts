import { getDatabase } from './fixtures'
import type { Toast } from './types'

export function getActiveToasts(coachId: string): Toast[] {
  return getDatabase()
    .toasts.filter((toast) => toast.coachId === coachId && !toast.dismissed)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function dismissToast(toastId: string): void {
  const toast = getDatabase().toasts.find((t) => t.id === toastId)
  if (toast) {
    toast.dismissed = true
  }
}

export function getNotifications(coachId: string): Toast[] {
  return getDatabase()
    .toasts.filter((toast) => toast.coachId === coachId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}
