import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { retryFailedQueries } from '@/lib/queryRetry'
import { CheckInInbox } from '@/features/check-ins/components/CheckInInbox'
import { useCoach } from '@/hooks/useCoach'

function CheckInsPage() {
  const { t } = useTranslation()
  const coachQuery = useCoach()

  return (
    <PageContainer title="check-ins" description={t('checkIns:page.description')}>
      <h2 className="font-heading mb-4 text-lg font-semibold">{t('checkIns:page.clients')}</h2>
      {coachQuery.isPending ? (
        <div className="grid gap-4">
          <Skeleton className="h-9" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : coachQuery.isError ? (
        <QueryErrorState
          message={t('checkIns:page.loadError')}
          onRetry={() => retryFailedQueries(coachQuery)}
        />
      ) : coachQuery.data ? (
        <CheckInInbox coachId={coachQuery.data.id} />
      ) : null}
    </PageContainer>
  )
}

export const Route = createFileRoute('/check-ins/')({
  component: CheckInsPage,
})
