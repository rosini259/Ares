import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CoachProfileSection } from '@/features/settings/components/CoachProfileSection'
import { SubscriptionTierSection } from '@/features/settings/components/SubscriptionTierSection'
import { ToastPreferencesSection } from '@/features/settings/components/ToastPreferencesSection'
import { useCoach } from '@/features/settings/hooks/useCoach'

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
        <div className="flex flex-col items-start gap-3 rounded-md border p-6">
          <p className="text-sm">Couldn&apos;t load your settings. Please try again.</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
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
