import { beforeEach, describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY } from '@/stores/uiStore'

async function loadUiStore() {
  return await import('@/stores/uiStore')
}

describe('useUiStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.resetModules()
  })

  it('defaults to light theme when nothing is stored', async () => {
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('light')
  })

  it('reads dark theme from localStorage', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('dark')
  })

  it('toggleTheme flips the theme and persists it', async () => {
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('light')
    useUiStore.getState().toggleTheme()
    expect(useUiStore.getState().theme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    useUiStore.getState().toggleTheme()
    expect(useUiStore.getState().theme).toBe('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('setSidebarOpen controls the sidebar drawer state', async () => {
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().sidebarOpen).toBe(false)
    useUiStore.getState().setSidebarOpen(true)
    expect(useUiStore.getState().sidebarOpen).toBe(true)
    useUiStore.getState().setSidebarOpen(false)
    expect(useUiStore.getState().sidebarOpen).toBe(false)
  })
})
