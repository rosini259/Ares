import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import { App } from './App.tsx'
import {
  applyDocumentLanguage,
  bootstrapI18n,
  DEFAULT_LANGUAGE,
  getStoredLanguage,
} from './i18n/i18n'

function renderApp(): void {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

async function start(): Promise<void> {
  const language = getStoredLanguage()
  const boot = bootstrapI18n(language)
  if (language === 'ar') {
    await boot
  }
  renderApp()
}

void start().catch(() => {
  applyDocumentLanguage(DEFAULT_LANGUAGE)
  renderApp()
})
