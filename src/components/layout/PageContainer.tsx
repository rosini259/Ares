import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import type { PageKey } from '@/lib/pages'

export interface PageContainerProps {
  title: PageKey
  description?: string
  actions?: ReactNode
  children?: ReactNode
  className?: string
  focusOnMount?: boolean
}

export function PageContainer({
  title,
  description,
  actions,
  children,
  className,
  focusOnMount = false,
}: PageContainerProps) {
  const { t } = useTranslation()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (focusOnMount) {
      headingRef.current?.focus()
    }
  }, [focusOnMount])

  return (
    <section aria-labelledby="page-title" className={cn('px-4 py-6 sm:px-6 lg:px-8', className)}>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1
            id="page-title"
            ref={headingRef}
            tabIndex={focusOnMount ? -1 : undefined}
            className={cn(
              'font-heading text-2xl font-semibold tracking-tight',
              focusOnMount && 'outline-none',
            )}
          >
            {t(`nav:titles.${title}`)}
          </h1>
          {description ? <p className="text-muted-foreground mt-1 text-sm">{description}</p> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </header>
      {children}
    </section>
  )
}
