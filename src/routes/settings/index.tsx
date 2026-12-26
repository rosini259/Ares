import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { CoachProfileSection } from '@/features/settings/components/CoachProfileSection'
import { SubscriptionTierSection } from '@/features/settings/components/SubscriptionTierSection'
import { ToastPreferencesSection } from '@/features/settings/components/ToastPreferencesSection'
import { useCoach } from '@/hooks/useCoach'

function SettingsPage() {
  const { data: coach, isPending, isError, refetch } = useCoach()

  return (
    <PageContainer
      title="settings"
      description="Manage your profile, toast preferences, and subscription tier."
    >
      {isPending ? (
        <div className="grid gap-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-28" />
          <Skeleton className="h-24" />
        </div>
      ) : isError ? (
        <QueryErrorState
          message="Couldn't load your settings. Please try again."
          onRetry={() => refetch()}
        />
      ) : coach ? (
        <div className="grid gap-6">
          <CoachProfileSection coach={coach} />
          <SubscriptionTierSection tier={coach.subscriptionTier} />
          <ToastPreferencesSection coach={coach} />
        </div>
      ) : null}
    </PageContainer>
  )
}

export const Route = createFileRoute('/settings/')({
  component: SettingsPage,
})
