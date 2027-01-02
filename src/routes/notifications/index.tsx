import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Skeleton } from '@/components/ui/skeleton'
import type { ToastType } from '@/data/types'
import { useCoach } from '@/hooks/useCoach'
import { useDismissToast } from '@/features/notifications/hooks/useDismissToast'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { FilterChipGroup } from '@/components/shared/FilterChipGroup'
import { NotificationItem } from '@/features/notifications/components/NotificationItem'

const TYPE_FILTERS: ToastType[] = ['plan_overdue', 'package_expired']

function NotificationsPage() {
  const { t } = useTranslation()
  const coachQuery = useCoach()
  const coachId = coachQuery.data?.id ?? ''
  const notificationsQuery = useNotifications(coachId)
  const dismissToast = useDismissToast()
  const [selectedTypes, setSelectedTypes] = useState<ToastType[]>([])

  function handleTypeToggle(type: ToastType): void {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    )
  }

  if (coachQuery.isPending || notificationsQuery.isPending) {
    return (
      <PageContainer title="notifications" description={t('notifications:page.description')}>
        <div className="grid gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </PageContainer>
    )
  }

  if (coachQuery.isError || notificationsQuery.isError) {
    return (
      <PageContainer title="notifications" description={t('notifications:page.description')}>
        <QueryErrorState
          message={t('notifications:page.loadError')}
          onRetry={() => retryFailedQueries(coachQuery, notificationsQuery)}
        />
      </PageContainer>
    )
  }

  const items = notificationsQuery.data ?? []
  const visible =
    selectedTypes.length === 0 ? items : items.filter((toast) => selectedTypes.includes(toast.type))
  const filterOptions = TYPE_FILTERS.map((value) => ({
    value,
    label: t(`notifications:page.filters.${value}`),
  }))

  return (
    <PageContainer title="notifications" description={t('notifications:page.description')}>
      <FilterChipGroup
        label={t('notifications:page.filterByType')}
        options={filterOptions}
        selected={selectedTypes}
        onToggle={handleTypeToggle}
        trailing={
          selectedTypes.length > 0 ? (
            <button
              type="button"
              onClick={() => setSelectedTypes([])}
              className="text-muted-foreground hover:text-foreground text-xs underline"
            >
              {t('common:clearFilters')}
            </button>
          ) : null
        }
      />
      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('notifications:page.empty')}</p>
      ) : visible.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('notifications:page.noMatches')}</p>
      ) : (
        <ul className="grid gap-3" aria-label={t('notifications:page.listAria')}>
          {visible.map((toast) => (
            <NotificationItem
              key={toast.id}
              toast={toast}
              onDismiss={(id) => dismissToast.mutate(id)}
              isDismissing={dismissToast.isPending}
            />
          ))}
        </ul>
      )}
    </PageContainer>
  )
}

export const Route = createFileRoute('/notifications/')({
  component: NotificationsPage,
})
