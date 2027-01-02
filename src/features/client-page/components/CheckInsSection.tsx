import { useState } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { Client } from '@/data/types'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { usePlansForClient } from '@/features/plans/hooks/usePlansForClient'
import { CheckInCard } from '@/features/check-ins/components/CheckInCard'
import { ClientCheckInModal } from '@/features/check-ins/components/ClientCheckInModal'

interface CheckInsSectionProps {
  client: Client
}

export function CheckInsSection({ client }: CheckInsSectionProps) {
  const { t } = useTranslation()
  const [reviewOpen, setReviewOpen] = useState(false)
  const checkInsQuery = useCheckIns(client.id)
  const plansQuery = usePlansForClient(client.id)

  if (checkInsQuery.isPending || plansQuery.isPending) {
    return (
      <section aria-labelledby="client-checkins-heading">
        <h2 id="client-checkins-heading" className="font-heading mb-3 text-xl font-semibold">
          {t('clientPage:checkInsSection.heading')}
        </h2>
        <div className="grid gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </section>
    )
  }

  if (checkInsQuery.isError || plansQuery.isError) {
    return (
      <section aria-labelledby="client-checkins-heading">
        <h2 id="client-checkins-heading" className="font-heading mb-3 text-xl font-semibold">
          {t('clientPage:checkInsSection.heading')}
        </h2>
        <QueryErrorState
          message={t('clientPage:checkInsSection.loadError')}
          onRetry={() => retryFailedQueries(checkInsQuery, plansQuery)}
        />
      </section>
    )
  }

  const checkIns = checkInsQuery.data
  const plans = plansQuery.data
  const plansById = new Map((plans ?? []).map((plan) => [plan.id, plan]))

  const checkInsByPlan = new Map<string, typeof checkIns>()
  for (const checkIn of checkIns ?? []) {
    const grouped = checkInsByPlan.get(checkIn.planId) ?? []
    grouped.push(checkIn)
    checkInsByPlan.set(checkIn.planId, grouped)
  }

  const orphanCheckIns = (checkIns ?? []).filter((checkIn) => !plansById.has(checkIn.planId))
  const hasCheckIns = (checkIns ?? []).length > 0

  return (
    <section aria-labelledby="client-checkins-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="client-checkins-heading" className="font-heading text-xl font-semibold">
          {t('clientPage:checkInsSection.heading')}
        </h2>
        {hasCheckIns && (
          <Button type="button" variant="outline" size="sm" onClick={() => setReviewOpen(true)}>
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            {t('clientPage:checkInsSection.reviewButton')}
          </Button>
        )}
      </div>
      {hasCheckIns ? (
        <div className="grid gap-4">
          {(plans ?? []).map((plan) => {
            const planCheckIns = checkInsByPlan.get(plan.id) ?? []
            if (planCheckIns.length === 0) {
              return null
            }
            return (
              <div key={plan.id} className="grid gap-3">
                <h3 className="text-muted-foreground text-sm font-medium">{plan.title}</h3>
                <div className="grid gap-3">
                  {planCheckIns.map((checkIn) => (
                    <CheckInCard
                      key={checkIn.id}
                      plan={plan}
                      checkIn={checkIn}
                      clientName={client.name}
                      showReviewActions={false}
                      onOpenReview={() => setReviewOpen(true)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
          {orphanCheckIns.length > 0 && (
            <div className="grid gap-3">
              <h3 className="text-muted-foreground text-sm font-medium">
                {t('clientPage:checkInsSection.deletedPlan')}
              </h3>
              <div className="grid gap-3">
                {orphanCheckIns.map((checkIn) => (
                  <CheckInCard
                    key={checkIn.id}
                    plan={null}
                    checkIn={checkIn}
                    clientName={client.name}
                    showReviewActions={false}
                    onOpenReview={() => setReviewOpen(true)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">{t('clientPage:checkInsSection.empty')}</p>
      )}

      <ClientCheckInModal
        client={client}
        checkIns={checkIns ?? []}
        plansById={plansById}
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
      />
    </section>
  )
}
