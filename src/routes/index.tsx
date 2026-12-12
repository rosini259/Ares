import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useCoach } from '@/features/settings/hooks/useCoach'
import { useAllCheckIns } from '@/features/check-ins/hooks/useAllCheckIns'
import { useCoachSubscription } from '@/features/subscriptions/hooks/useCoachSubscription'
import { useCheckAndArchiveExpiredPackages } from '@/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages'
import { useClients } from '@/features/clients/hooks/useClients'

const REVENUE_PER_ACTIVE_CLIENT = 149

function HomePage() {
  const { data: coach, isPending: coachPending } = useCoach()
  const coachId = coach?.id ?? ''
  const { data: subscription } = useCoachSubscription(coachId)
  const { data: checkIns, isPending: checkInsPending } = useAllCheckIns(coachId)
  const { mutate: archiveExpired } = useCheckAndArchiveExpiredPackages()

  const { data: clientsData, isPending: clientsPending } = useClients({
    status: 'active',
    page: 1,
    pageSize: 100,
  })

  useEffect(() => {
    if (coachId) {
      archiveExpired(coachId)
    }
  }, [coachId, archiveExpired])

  if (coachPending) {
    return (
      <PageContainer
        title="home"
        description="Overview of your coaching business — revenue, active clients, and pending check-ins."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </PageContainer>
    )
  }

  const activeClients = clientsData?.total ?? 0
  const revenue = activeClients * REVENUE_PER_ACTIVE_CLIENT
  const tier = subscription?.success ? subscription.data : null
  const pendingCheckIns = (checkIns ?? []).filter((c) => !c.reviewed).length

  return (
    <PageContainer
      title="home"
      description="Overview of your coaching business — revenue, active clients, and pending check-ins."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-card flex flex-col gap-1 rounded-md border p-4">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">Active clients</p>
          {clientsPending ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="text-2xl font-semibold">{activeClients}</p>
          )}
          <p className="text-muted-foreground text-xs">
            <Link to="/clients" className="text-accent-text hover:underline">
              View all clients
            </Link>
          </p>
        </div>

        <div className="bg-card flex flex-col gap-1 rounded-md border p-4">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">monthly revenue</p>
          {clientsPending ? (
            <Skeleton className="h-8 w-24" />
          ) : (
            <p className="text-2xl font-semibold">${revenue.toLocaleString()}</p>
          )}
          <p className="text-muted-foreground text-xs">
            Estimated monthly · ${REVENUE_PER_ACTIVE_CLIENT} per client
          </p>
          {tier ? (
            <Badge variant="secondary" className="mt-2 w-fit capitalize">
              {tier}
            </Badge>
          ) : null}
        </div>

        <div className="bg-card flex flex-col gap-2 rounded-md border p-4">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Check-ins to review
          </p>
          {checkInsPending ? (
            <Skeleton className="h-8 w-12" />
          ) : (
            <p className="text-2xl font-semibold">{pendingCheckIns}</p>
          )}
          <p className="text-muted-foreground text-xs">
            {pendingCheckIns === 0
              ? 'All caught up — no pending check-ins.'
              : `${pendingCheckIns} ${pendingCheckIns === 1 ? 'check-in needs' : 'check-ins need'} your review.`}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-2 w-fit">
            <Link to="/check-ins">Review check-ins</Link>
          </Button>
        </div>
      </div>
    </PageContainer>
  )
}

export const Route = createFileRoute('/')({
  component: HomePage,
})
