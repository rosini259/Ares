import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY } from '@/stores/uiStore'

async function loadUiStore() {
  return await import('@/stores/uiStore')
}

function setPrefersDark(matches: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)' ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

describe('useUiStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.resetModules()
    setPrefersDark(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('defaults to light theme when nothing is stored and the system prefers light', async () => {
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('light')
  })

  it('follows the system dark preference when nothing is stored', async () => {
    setPrefersDark(true)
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('dark')
  })

  it('keeps a saved light choice when the system prefers dark', async () => {
    setPrefersDark(true)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('light')
  })

  it('keeps a saved dark choice when the system prefers light', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('dark')
  })

  it('falls back to the system preference for an invalid saved value', async () => {
    setPrefersDark(true)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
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

  it('falls back to the system preference and still toggles when storage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    setPrefersDark(true)
    const { useUiStore } = await loadUiStore()
    expect(useUiStore.getState().theme).toBe('dark')
    expect(() => useUiStore.getState().toggleTheme()).not.toThrow()
    expect(useUiStore.getState().theme).toBe('light')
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
