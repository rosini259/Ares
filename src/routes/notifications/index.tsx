import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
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

const TYPE_FILTERS: { value: ToastType; label: string }[] = [
  { value: 'plan_overdue', label: 'Plan overdue' },
  { value: 'package_expired', label: 'Package expired' },
]

function NotificationsPage() {
  const coachQuery = useCoach()
  const coachId = coachQuery.data?.id ?? ''
  const notificationsQuery = useNotifications(coachId)
  const dismissToast = useDismissToast()
  const [selectedTypes, setSelectedTypes] = useState<ToastType[]>([])

  function handleTypeToggle(type: ToastType): void {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    )
  }

  if (coachQuery.isPending || notificationsQuery.isPending) {
    return (
      <PageContainer
        title="notifications"
        description="A history of every alert — including ones you have dismissed."
      >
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
      <PageContainer
        title="notifications"
        description="A history of every alert — including ones you have dismissed."
      >
        <QueryErrorState
          message="Couldn't load your notifications. Please try again."
          onRetry={() => retryFailedQueries(coachQuery, notificationsQuery)}
        />
      </PageContainer>
    )
  }

  const items = notificationsQuery.data ?? []
  const visible =
    selectedTypes.length === 0 ? items : items.filter((toast) => selectedTypes.includes(toast.type))

  return (
    <PageContainer
      title="notifications"
      description="A history of every alert — including ones you have dismissed."
    >
      <FilterChipGroup
        label="Filter by type"
        options={TYPE_FILTERS}
        selected={selectedTypes}
        onToggle={handleTypeToggle}
        trailing={
          selectedTypes.length > 0 ? (
            <button
              type="button"
              onClick={() => setSelectedTypes([])}
              className="text-muted-foreground hover:text-foreground text-xs underline"
            >
              Clear filters
            </button>
          ) : null
        }
      />
      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">You have no notifications.</p>
      ) : visible.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No notifications match the selected filters.
        </p>
      ) : (
        <ul className="grid gap-3" aria-label="Notifications">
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
