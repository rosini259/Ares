import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PageContainer } from '@/components/layout/PageContainer'
import { MotionGrid, MotionGridItem } from '@/components/shared/MotionGrid'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { retryFailedQueries } from '@/lib/queryRetry'
import type { SubscriptionOffer } from '@/data/types'
import { useCoach } from '@/hooks/useCoach'
import { useDeleteSubscriptionOffer } from '@/features/subscriptions/hooks/useDeleteSubscriptionOffer'
import { useSubscriptionOffers } from '@/features/subscriptions/hooks/useSubscriptionOffers'
import { AssignOfferDialog } from '@/features/subscriptions/components/AssignOfferDialog'
import { CreateOfferDialog } from '@/features/subscriptions/components/CreateOfferDialog'
import { EditOfferDialog } from '@/features/subscriptions/components/EditOfferDialog'
import { SubscriptionOfferCard } from '@/features/subscriptions/components/SubscriptionOfferCard'
import { useActionToastStore } from '@/stores/actionToastStore'

function SubscriptionsPage() {
  const { t } = useTranslation()
  const coachQuery = useCoach()
  const coach = coachQuery.data
  const offersQuery = useSubscriptionOffers(coach?.id ?? '')
  const offers = offersQuery.data
  const isPending = coachQuery.isPending || offersQuery.isPending
  const isError = coachQuery.isError || offersQuery.isError
  const deleteOffer = useDeleteSubscriptionOffer()
  const push = useActionToastStore((s) => s.push)
  const [assignTarget, setAssignTarget] = useState<SubscriptionOffer | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SubscriptionOffer | null>(null)
  const [editTarget, setEditTarget] = useState<SubscriptionOffer | null>(null)

  function handleDeleteOffer(): void {
    if (!deleteTarget || !coach) return
    deleteOffer.mutate(
      { offerId: deleteTarget.id, coachId: coach.id },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('subscriptions:page.offerMissing'))
            setDeleteTarget(null)
            return
          }
          push(t('subscriptions:page.offerDeleted', { title: deleteTarget.title }))
          setDeleteTarget(null)
        },
      },
    )
  }

  return (
    <PageContainer
      title="subscriptions"
      description={t('subscriptions:page.description')}
      actions={<CreateOfferDialog />}
    >
      <h2 className="font-heading mb-4 text-lg font-semibold">
        {t('subscriptions:page.offersHeading')}
      </h2>
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : isError ? (
        <QueryErrorState
          message={t('subscriptions:page.loadError')}
          onRetry={() => retryFailedQueries(coachQuery, offersQuery)}
        />
      ) : offers && offers.length > 0 ? (
        <MotionGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => (
            <MotionGridItem key={offer.id} className="h-full">
              <SubscriptionOfferCard
                offer={offer}
                onAssign={setAssignTarget}
                onDelete={setDeleteTarget}
                onEdit={setEditTarget}
              />
            </MotionGridItem>
          ))}
        </MotionGrid>
      ) : (
        <p className="text-muted-foreground text-sm">{t('subscriptions:page.empty')}</p>
      )}

      <EditOfferDialog offer={editTarget} onClose={() => setEditTarget(null)} />
      <AssignOfferDialog offer={assignTarget} onClose={() => setAssignTarget(null)} />

      {deleteTarget ? (
        <AlertDialog
          open={deleteTarget !== null}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null)
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t('subscriptions:delete.title', { title: deleteTarget.title })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t('subscriptions:delete.description')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common:cancel')}</AlertDialogCancel>
              <AlertDialogAction
                className="destructive-base"
                onClick={handleDeleteOffer}
                disabled={deleteOffer.isPending}
              >
                {t('subscriptions:delete.confirm')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </PageContainer>
  )
}

export const Route = createFileRoute('/subscriptions/')({
  component: SubscriptionsPage,
})
