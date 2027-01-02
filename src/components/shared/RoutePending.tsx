import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

export function RoutePending() {
  const { t } = useTranslation()
  return (
    <section
      aria-label={t('common:loadingPage')}
      aria-busy="true"
      className="px-4 py-6 sm:px-6 lg:px-8"
      data-testid="route-pending"
    >
      <div className="mb-6 flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
      <span role="status" className="sr-only">
        {t('common:loadingPage')}
      </span>
    </section>
  )
}
