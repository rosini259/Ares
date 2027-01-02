import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@/components/ui/segmented'
import { switchLanguage, type Language } from '@/i18n/i18n'

export function LanguageSection() {
  const { t, i18n } = useTranslation()
  const [switching, setSwitching] = useState<Language | null>(null)
  const currentLanguage: Language = i18n.language === 'ar' ? 'ar' : 'en'

  const languageOptions: { value: Language; label: string }[] = [
    { value: 'en', label: t('settings:language.english') },
    { value: 'ar', label: t('settings:language.arabic') },
  ]

  async function handleChange(next: Language): Promise<void> {
    if (next === currentLanguage || switching) return
    setSwitching(next)
    try {
      await switchLanguage(next)
    } finally {
      setSwitching(null)
    }
  }

  return (
    <section aria-labelledby="settings-language-heading">
      <h2 id="settings-language-heading" className="font-heading mb-3 text-lg font-semibold">
        {t('settings:language.heading')}
      </h2>
      <div className="bg-card grid gap-3 rounded-md border p-4">
        <div className="grid gap-1.5">
          <span id="settings-language-label" className="text-sm font-medium">
            {t('settings:language.label')}
          </span>
          <p className="text-muted-foreground text-sm">{t('settings:language.hint')}</p>
        </div>
        <SegmentedControl
          value={currentLanguage}
          onChange={handleChange}
          options={languageOptions}
          label={t('settings:language.label')}
          className="max-w-xs"
        />
      </div>
      {switching ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-background/80 fixed inset-0 z-100 flex flex-col items-center justify-center gap-3 backdrop-blur-sm"
        >
          <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" strokeWidth={1.5} />
          <p className="text-sm font-medium">{t('settings:language.switching')}</p>
        </div>
      ) : null}
    </section>
  )
}
