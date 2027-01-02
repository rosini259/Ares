import '@fontsource-variable/beiruti/index.css'
import '@fontsource/tajawal/400.css'
import '@fontsource/tajawal/500.css'
import '@fontsource/tajawal/700.css'

const ARABIC_FONT_SAMPLES = [
  '400 1rem Tajawal',
  '500 1rem Tajawal',
  '700 1rem Tajawal',
  '600 1rem "Beiruti Variable"',
]

export async function loadArabicFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return
  await Promise.all(ARABIC_FONT_SAMPLES.map((font) => document.fonts.load(font, 'مرحبا بالعالم')))
}
