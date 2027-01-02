import { Menu, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { ToastHost } from '@/features/notifications/components/ToastHost'
import { useUiStore } from '@/stores/uiStore'

export function TopBar() {
  const { t } = useTranslation()
  const theme = useUiStore((s) => s.theme)
  const toggleTheme = useUiStore((s) => s.toggleTheme)
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen)

  return (
    <header className="bg-background sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b px-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label={t('nav:openNavigation')}
      >
        <Menu className="h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
      </Button>
      <div className="flex items-center gap-1">
        <ToastHost />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('nav:switchToLightMode') : t('nav:switchToDarkMode')}
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
          ) : (
            <Moon className="h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
          )}
        </Button>
      </div>
    </header>
  )
}
