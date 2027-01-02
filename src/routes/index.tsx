import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer'
import { IntentLink } from '@/components/shared/IntentLink'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useCoach } from '@/hooks/useCoach'
import { useAllCheckIns } from '@/features/check-ins/hooks/useAllCheckIns'
import { useCoachSubscription } from '@/features/subscriptions/hooks/useCoachSubscription'
import { useClients } from '@/features/clients/hooks/useClients'
import { formatNumber, toLocalizedDigits } from '@/i18n/format'
import { tierLabel } from '@/lib/presetLabels'

const REVENUE_PER_ACTIVE_CLIENT = 149

function HomePage() {
  const { t } = useTranslation()
  const coachQuery = useCoach()
  const coachId = coachQuery.data?.id ?? ''
  const subscriptionQuery = useCoachSubscription(coachId)
  const checkInsQuery = useAllCheckIns(coachId)

  const clientsQuery = useClients({
    status: 'active',
    page: 1,
    pageSize: 100,
  })

  if (coachQuery.isPending) {
    return (
      <PageContainer title="home" description={t('common:home.description')}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </PageContainer>
    )
  }

  if (
    coachQuery.isError ||
    subscriptionQuery.isError ||
    checkInsQuery.isError ||
    clientsQuery.isError
  ) {
    return (
      <PageContainer title="home" description={t('common:home.description')}>
        <QueryErrorState
          message={t('common:home.loadError')}
          onRetry={() =>
            retryFailedQueries(coachQuery, subscriptionQuery, checkInsQuery, clientsQuery)
          }
        />
      </PageContainer>
    )
  }

  const subscription = subscriptionQuery.data
  const checkIns = checkInsQuery.data
  const clientsData = clientsQuery.data
  const checkInsPending = checkInsQuery.isPending
  const clientsPending = clientsQuery.isPending
  const activeClients = clientsData?.total ?? 0
  const revenue = activeClients * REVENUE_PER_ACTIVE_CLIENT
  const tier = subscription?.success ? subscription.data : null
  const pendingCheckIns = (checkIns ?? []).filter((c) => !c.reviewed).length

  return (
    <PageContainer title="home" description={t('common:home.description')}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-card flex flex-col gap-1 rounded-md border p-4">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            {t('common:home.activeClients')}
          </p>
          {clientsPending ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="text-2xl font-semibold">{formatNumber(activeClients)}</p>
          )}
          <p className="text-muted-foreground text-xs">
            <IntentLink to="/clients" className="text-accent-text hover:underline">
              {t('common:home.viewAllClients')}
            </IntentLink>
          </p>
        </div>

        <div className="bg-card flex flex-col gap-1 rounded-md border p-4">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            {t('common:home.monthlyRevenue')}
          </p>
          {clientsPending ? (
            <Skeleton className="h-8 w-24" />
          ) : (
            <p className="text-2xl font-semibold">
              ${toLocalizedDigits(revenue.toLocaleString('en-US'))}
            </p>
          )}
          <p className="text-muted-foreground text-xs">
            {t('common:home.estimatedRevenue', {
              amount: toLocalizedDigits(String(REVENUE_PER_ACTIVE_CLIENT)),
            })}
          </p>
          {tier ? (
            <Badge variant="secondary" className="mt-2 w-fit capitalize">
              {tierLabel(t, tier)}
            </Badge>
          ) : null}
        </div>

        <div className="bg-card flex flex-col gap-2 rounded-md border p-4">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            {t('common:home.checkInsToReview')}
          </p>
          {checkInsPending ? (
            <Skeleton className="h-8 w-12" />
          ) : (
            <p className="text-2xl font-semibold">{formatNumber(pendingCheckIns)}</p>
          )}
          <p className="text-muted-foreground text-xs">
            {pendingCheckIns === 0
              ? t('common:home.allCaughtUp')
              : t('common:home.pendingReview', {
                  count: pendingCheckIns,
                  value: toLocalizedDigits(String(pendingCheckIns)),
                })}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-2 w-fit">
            <IntentLink to="/check-ins">{t('common:home.reviewCheckIns')}</IntentLink>
          </Button>
        </div>
      </div>
    </PageContainer>
  )
}

export const Route = createFileRoute('/')({
  component: HomePage,
})
