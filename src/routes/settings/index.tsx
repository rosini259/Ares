import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { CoachProfileSection } from '@/features/settings/components/CoachProfileSection'
import { LanguageSection } from '@/features/settings/components/LanguageSection'
import { SubscriptionTierSection } from '@/features/settings/components/SubscriptionTierSection'
import { ToastPreferencesSection } from '@/features/settings/components/ToastPreferencesSection'
import { useCoach } from '@/hooks/useCoach'

function SettingsPage() {
  const { t } = useTranslation()
  const { data: coach, isPending, isError, refetch } = useCoach()

  return (
    <PageContainer title="settings" description={t('settings:description')}>
      {isPending ? (
        <div className="grid gap-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-28" />
          <Skeleton className="h-24" />
        </div>
      ) : isError ? (
        <QueryErrorState message={t('settings:loadError')} onRetry={() => refetch()} />
      ) : coach ? (
        <div className="grid gap-6">
          <LanguageSection />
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
