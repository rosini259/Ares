export type PageKey =
  | 'home'
  | 'clients'
  | 'plan-builder'
  | 'check-ins'
  | 'notifications'
  | 'subscriptions'
  | 'settings'
  | 'client-detail'
  | 'not-found'
  | 'error'

export const PAGE_TITLES: Record<PageKey, string> = {
  home: 'Home',
  clients: 'Clients',
  'plan-builder': 'Plan Builder',
  'check-ins': 'Check-ins',
  notifications: 'Notifications',
  subscriptions: 'Subscriptions',
  settings: 'Settings',
  'client-detail': 'Client',
  'not-found': 'Page not found',
  error: 'Something went wrong',
}
