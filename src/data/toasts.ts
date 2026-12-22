import { clone } from './clone'
import { createId, getDatabase } from './fixtures'
import { checkAndArchiveExpiredPackages } from './subscriptions'
import type { PlanType, Toast } from './types'

interface ToastIssue {
  type: Toast['type']
  clientId: string
  planType?: PlanType
  triggerDate: string
}

export function toastIssueKey(issue: ToastIssue): string {
  return [issue.type, issue.clientId, issue.planType ?? '', issue.triggerDate].join('|')
}

export function getActiveToasts(coachId: string): Toast[] {
  const toasts = getDatabase()
    .toasts.filter((toast) => toast.coachId === coachId && !toast.dismissed)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return clone(toasts)
}

export function dismissToast(toastId: string): void {
  const toast = getDatabase().toasts.find((t) => t.id === toastId)
  if (toast) {
    toast.dismissed = true
  }
}

export function getNotifications(coachId: string): Toast[] {
  const toasts = getDatabase()
    .toasts.filter((toast) => toast.coachId === coachId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return clone(toasts)
}

export function syncCoachNotifications(coachId: string): void {
  const database = getDatabase()
  const now = Date.now()
  const archivedClients = checkAndArchiveExpiredPackages(coachId)
  const knownIssues = new Set(database.toasts.map(toastIssueKey))

  function createToastIfMissing(issue: ToastIssue, message: string): void {
    const key = toastIssueKey(issue)
    if (knownIssues.has(key)) {
      return
    }
    knownIssues.add(key)
    database.toasts.push({
      id: createId(),
      coachId,
      type: issue.type,
      clientId: issue.clientId,
      planType: issue.planType,
      message,
      triggerDate: issue.triggerDate,
      dismissed: false,
      createdAt: new Date(now).toISOString(),
    })
  }

  for (const client of archivedClients) {
    const clientPackage = database.clientPackages.find((item) => item.clientId === client.id)
    if (!clientPackage) {
      continue
    }
    createToastIfMissing(
      { type: 'package_expired', clientId: client.id, triggerDate: clientPackage.expiryDate },
      `${client.name}'s package expired`,
    )
  }

  for (const plan of database.plans) {
    if (plan.coachId !== coachId || plan.clientId === null || plan.checkpointDate === null) {
      continue
    }
    if (!plan.isActive || new Date(plan.checkpointDate).getTime() >= now) {
      continue
    }
    const client = database.clients.find((item) => item.id === plan.clientId)
    if (!client) {
      continue
    }
    createToastIfMissing(
      {
        type: 'plan_overdue',
        clientId: client.id,
        planType: plan.type,
        triggerDate: plan.checkpointDate,
      },
      `${client.name}'s ${plan.type} plan checkpoint is overdue`,
    )
  }
}
