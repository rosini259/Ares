export type ClientStatus = 'active' | 'archived' | 'all'

export type ClientSortField = 'name' | 'createdAt'

export interface ClientSort {
  field: ClientSortField
  direction: 'asc' | 'desc'
}

export interface ClientListFilters {
  query?: string
  status?: ClientStatus
  tags?: string[]
  sort?: ClientSort | null
  page?: number
  pageSize?: number
}

export const clientKeys = {
  all: ['clients'] as const,
  lists: () => [...clientKeys.all, 'list'] as const,
  list: (filters?: ClientListFilters) => [...clientKeys.lists(), filters ?? {}] as const,
  details: () => [...clientKeys.all, 'detail'] as const,
  detail: (id: string) => [...clientKeys.details(), id] as const,
  tags: (coachId: string) => [...clientKeys.all, 'tags', coachId] as const,
}

export const planKeys = {
  all: ['plans'] as const,
  templates: (coachId?: string) => [...planKeys.all, 'template', coachId ?? ''] as const,
  forClient: (clientId: string) => [...planKeys.all, 'client', clientId] as const,
  forCoach: (coachId: string) => [...planKeys.all, 'coach', coachId] as const,
  detail: (planId: string) => [...planKeys.all, 'plan', planId] as const,
}

export const checkInKeys = {
  all: ['checkIns'] as const,
  forClient: (clientId: string, planId?: string) =>
    [...checkInKeys.all, 'client', clientId, planId ?? ''] as const,
  inbox: (coachId: string) => [...checkInKeys.all, 'inbox', coachId] as const,
}

export const progressKeys = {
  all: ['progress'] as const,
  photos: (clientId: string) => [...progressKeys.all, 'photos', clientId] as const,
  measurements: (clientId: string) => [...progressKeys.all, 'measurements', clientId] as const,
  compliance: (
    clientId: string,
    planType: 'workout' | 'nutrition' | 'cardio',
    period: 'week' | 'month' | '90day',
  ) => [...progressKeys.all, 'compliance', clientId, planType, period] as const,
}

export const subscriptionKeys = {
  all: ['subscriptions'] as const,
  coach: (coachId: string) => [...subscriptionKeys.all, 'coach', coachId] as const,
  package: (clientId: string) => [...subscriptionKeys.all, 'package', clientId] as const,
  offers: (coachId: string) => [...subscriptionKeys.all, 'offers', coachId] as const,
}

export const toastKeys = {
  all: ['toasts'] as const,
  active: (coachId: string) => [...toastKeys.all, 'active', coachId] as const,
  notifications: (coachId: string) => [...toastKeys.all, 'notifications', coachId] as const,
}

export const activityLogKeys = {
  all: ['activityLog'] as const,
  forClient: (clientId: string) => [...activityLogKeys.all, clientId] as const,
}

export const searchKeys = {
  all: ['search'] as const,
  results: (coachId: string, query: string) => [...searchKeys.all, coachId, query] as const,
}

export const settingsKeys = {
  all: ['settings'] as const,
  coach: () => [...settingsKeys.all, 'coach'] as const,
}
