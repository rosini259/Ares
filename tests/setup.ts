import '@testing-library/jest-dom/vitest'
import { MotionGlobalConfig } from 'framer-motion'
import { afterEach, vi } from 'vitest'
import i18next from 'i18next'
import { LANGUAGE_STORAGE_KEY, applyDocumentLanguage, initI18n } from '../src/i18n/i18n'

MotionGlobalConfig.skipAnimations = true
initI18n()

afterEach(async () => {
  if (i18next.language !== 'en') {
    await i18next.changeLanguage('en')
    applyDocumentLanguage('en')
  }
  window.localStorage.removeItem(LANGUAGE_STORAGE_KEY)
})

window.HTMLElement.prototype.hasPointerCapture = () => false
window.HTMLElement.prototype.setPointerCapture = () => undefined
window.HTMLElement.prototype.releasePointerCapture = () => undefined
window.HTMLElement.prototype.scrollIntoView = () => undefined
window.scrollTo = () => undefined

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  configurable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

class MockResizeObserver {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}
Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: MockResizeObserver,
})
Object.defineProperty(globalThis, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: MockResizeObserver,
})

class MockIntersectionObserver {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
})
Object.defineProperty(globalThis, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
})
