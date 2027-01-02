import { describe, expect, it } from 'vitest'
import i18next from 'i18next'
import {
  LANGUAGES,
  LANGUAGE_STORAGE_KEY,
  NAMESPACES,
  applyDocumentLanguage,
  bootstrapI18n,
  getStoredLanguage,
  initI18n,
  namespaceFromPath,
  switchLanguage,
  type TranslationTree,
} from '@/i18n/i18n'

const enModules = import.meta.glob<TranslationTree>('../../../src/i18n/locales/en/*.json', {
  eager: true,
  import: 'default',
})
const arModules = import.meta.glob<TranslationTree>('../../../src/i18n/locales/ar/*.json', {
  eager: true,
  import: 'default',
})

function flatten(value: string | TranslationTree, prefix = ''): Record<string, string> {
  if (typeof value === 'string') return { [prefix]: value }
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value)) {
    Object.assign(out, flatten(item, prefix ? `${prefix}.${key}` : key))
  }
  return out
}

const PLURAL_SUFFIXES = ['_zero', '_one', '_two', '_few', '_many', '_other']

function baseKey(key: string): string {
  for (const suffix of PLURAL_SUFFIXES) {
    if (key.endsWith(suffix)) return key.slice(0, -suffix.length)
  }
  return key
}

describe('i18n setup and persistence', () => {
  it('initializes English as the default language', () => {
    initI18n()
    expect(i18next.language).toBe('en')
    expect(i18next.t('nav:titles.home')).toBe('Home')
    expect(LANGUAGES).toEqual(['en', 'ar'])
  })

  it('has the same namespaces and base keys in English and Arabic with non-empty Arabic copy', () => {
    const enNamespaces = Object.keys(enModules).map(namespaceFromPath).sort()
    const arNamespaces = Object.keys(arModules).map(namespaceFromPath).sort()
    expect(arNamespaces).toEqual(enNamespaces)
    expect([...NAMESPACES].sort()).toEqual(enNamespaces)

    for (const [path, enData] of Object.entries(enModules)) {
      const namespace = namespaceFromPath(path)
      const arData = arModules[path.replace('/en/', '/ar/')]
      if (!arData) throw new Error(`Missing Arabic locale for ${path}`)
      const enFlat = flatten(enData)
      const arFlat = flatten(arData)
      const arBaseKeys = new Set(Object.keys(arFlat).map(baseKey))
      for (const key of Object.keys(enFlat)) {
        expect(arBaseKeys.has(baseKey(key)), `${namespace}:${key}`).toBe(true)
      }
      for (const [key, value] of Object.entries(arFlat)) {
        expect(value.trim().length, `${namespace}:${key}`).toBeGreaterThan(0)
      }
    }
  })

  it('switches to Arabic, updates the document and persists the choice', async () => {
    await switchLanguage('ar')

    expect(i18next.language).toBe('ar')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ar')
    expect(i18next.t('nav:titles.settings')).toBe('الإعدادات')
    expect(i18next.t('settings:language.heading')).toBe('اللغة')
  })

  it('switches back to English and restores LTR', async () => {
    await switchLanguage('ar')
    await switchLanguage('en')

    expect(i18next.language).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
    expect(i18next.t('nav:titles.settings')).toBe('Settings')
  })

  it('reads a stored language and falls back to English for unknown values', () => {
    expect(getStoredLanguage()).toBe('en')
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar')
    expect(getStoredLanguage()).toBe('ar')
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr')
    expect(getStoredLanguage()).toBe('en')
  })

  it('boots English synchronously without writing a stored language', async () => {
    const boot = bootstrapI18n('en')

    expect(i18next.language).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull()

    await boot
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull()
  })

  it('boots straight into Arabic when it was saved', async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar')
    await bootstrapI18n()

    expect(i18next.language).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ar')
    expect(i18next.t('nav:titles.home')).toBe('الرئيسية')
  })

  it('sets the document language and direction directly', () => {
    applyDocumentLanguage('ar')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    applyDocumentLanguage('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
  })
})
