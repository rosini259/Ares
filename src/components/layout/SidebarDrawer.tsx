import type { ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useUiStore } from '@/stores/uiStore'

export interface SidebarDrawerProps {
  children: ReactNode
}

export function SidebarDrawer({ children }: SidebarDrawerProps) {
  const { t } = useTranslation()
  const sidebarOpen = useUiStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen)

  return (
    <DialogPrimitive.Root open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/40 lg:hidden" />
        <DialogPrimitive.Content className="bg-background/90 fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e backdrop-blur-md focus-visible:outline-none lg:hidden">
          <div className="flex h-14 shrink-0 items-center justify-between border-b px-4">
            <DialogPrimitive.Title className="font-heading text-lg font-semibold tracking-tight">
              {t('common:appName')}
            </DialogPrimitive.Title>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              aria-label={t('nav:closeNavigation')}
            >
              <X className="h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
