import i18next from 'i18next'
import type { TranslationTree } from './i18n'

const arModules = import.meta.glob<TranslationTree>('./locales/ar/*.json', {
  eager: true,
  import: 'default',
})

export function addArabicResources(namespaceFromPath: (path: string) => string): void {
  for (const [path, data] of Object.entries(arModules)) {
    const namespace = namespaceFromPath(path)
    if (!i18next.hasResourceBundle('ar', namespace)) {
      i18next.addResourceBundle('ar', namespace, data, true, true)
    }
  }
}
