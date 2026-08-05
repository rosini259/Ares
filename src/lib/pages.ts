export type PageKey =
  'home' | 'clients' | 'plan-builder' | 'check-ins' | 'notifications' | 'settings' | 'client-detail'

export const PAGE_TITLES: Record<PageKey, string> = {
  home: 'Home',
  clients: 'Clients',
  'plan-builder': 'Plan Builder',
  'check-ins': 'Check-ins',
  notifications: 'Notifications',
  settings: 'Settings',
  'client-detail': 'Client',
}
