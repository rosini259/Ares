import { create } from 'zustand'
import { readStorageItem, writeStorageItem } from '@/lib/storage'

export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'ares-theme'

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

function getSystemTheme(): Theme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light'
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getInitialTheme(): Theme {
  const stored = readStorageItem(THEME_STORAGE_KEY)
  return isTheme(stored) ? stored : getSystemTheme()
}

function persistTheme(theme: Theme): void {
  writeStorageItem(THEME_STORAGE_KEY, theme)
}

export interface UiState {
  theme: Theme
  sidebarOpen: boolean
  toggleTheme: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>()((set) => ({
  theme: getInitialTheme(),
  sidebarOpen: false,
  toggleTheme: () =>
    set((state) => {
      const next: Theme = state.theme === 'light' ? 'dark' : 'light'
      persistTheme(next)
      return { theme: next }
    }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}))
