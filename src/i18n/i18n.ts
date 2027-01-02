import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { readStorageItem, writeStorageItem } from '@/lib/storage'

export type Language = 'en' | 'ar'

export interface TranslationTree {
  readonly [key: string]: string | TranslationTree
}

export function namespaceFromPath(path: string): string {
  const file = path.split('/').pop() ?? ''
  return file.replace(/\.json$/, '')
}

export const LANGUAGES: readonly Language[] = ['en', 'ar']
export const DEFAULT_LANGUAGE: Language = 'en'
export const LANGUAGE_STORAGE_KEY = 'ares-language'

const enModules = import.meta.glob<TranslationTree>('./locales/en/*.json', {
  eager: true,
  import: 'default',
})

const enResources: Record<string, TranslationTree> = {}
for (const [path, data] of Object.entries(enModules)) {
  enResources[namespaceFromPath(path)] = data
}

export const NAMESPACES = Object.keys(enResources)

const loadedLanguages = new Set<Language>(['en'])

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'ar'
}

export function getStoredLanguage(): Language {
  const stored = readStorageItem(LANGUAGE_STORAGE_KEY)
  return isLanguage(stored) ? stored : DEFAULT_LANGUAGE
}

export function persistLanguage(language: Language): void {
  writeStorageItem(LANGUAGE_STORAGE_KEY, language)
}

export function applyDocumentLanguage(language: Language): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.lang = language
  root.dir = language === 'ar' ? 'rtl' : 'ltr'
}

export function initI18n(): void {
  if (i18next.isInitialized) return
  void i18next.use(initReactI18next).init({
    resources: { en: enResources },
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...LANGUAGES],
    defaultNS: 'common',
    ns: NAMESPACES,
    interpolation: { escapeValue: false },
    initAsync: false,
    returnNull: false,
  })
}

async function ensureLanguageLoaded(language: Language): Promise<void> {
  if (loadedLanguages.has(language)) return
  if (language === 'ar') {
    const [resources, fonts] = await Promise.all([
      import('./loadArabicResources'),
      import('./loadArabicFonts'),
    ])
    resources.addArabicResources(namespaceFromPath)
    await fonts.loadArabicFonts()
  }
  loadedLanguages.add(language)
}

async function applyLanguage(language: Language): Promise<void> {
  await ensureLanguageLoaded(language)
  await i18next.changeLanguage(language)
  applyDocumentLanguage(language)
}

export async function switchLanguage(language: Language): Promise<void> {
  initI18n()
  await applyLanguage(language)
  persistLanguage(language)
}

export async function bootstrapI18n(language: Language = getStoredLanguage()): Promise<void> {
  initI18n()
  if (language === DEFAULT_LANGUAGE) {
    applyDocumentLanguage(language)
    return
  }
  await applyLanguage(language)
}
