import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { SubscriptionOffer } from '@/data/types'
import { useCoach } from '@/hooks/useCoach'
import {
  subscriptionOfferSchema,
  type SubscriptionOfferValues,
} from '@/lib/validation/subscription'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUpdateSubscriptionOffer } from '../hooks/useUpdateSubscriptionOffer'
import { OfferFormFields } from './OfferFormFields'

interface EditOfferDialogProps {
  offer: SubscriptionOffer | null
  onClose: () => void
}

export function EditOfferDialog({ offer, onClose }: EditOfferDialogProps) {
  function handleClose(nextOpen: boolean): void {
    if (!nextOpen) {
      onClose()
    }
  }

  return (
    <Dialog open={offer !== null} onOpenChange={handleClose}>
      <DialogContent className="dialog-scroll-body">
        {offer && <EditOfferForm key={offer.id} offer={offer} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

interface EditOfferFormProps {
  offer: SubscriptionOffer
  onClose: () => void
}

function EditOfferForm({ offer, onClose }: EditOfferFormProps) {
  const { t } = useTranslation()
  const { data: coach } = useCoach()
  const updateOffer = useUpdateSubscriptionOffer()
  const push = useActionToastStore((s) => s.push)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<SubscriptionOfferValues>({
    resolver: zodResolver(subscriptionOfferSchema),
    defaultValues: {
      title: offer.title,
      durationDays: offer.durationDays,
      price: offer.price,
      description: offer.description ?? '',
    },
  })

  function handleUpdate(values: SubscriptionOfferValues): void {
    if (!coach) return
    updateOffer.mutate(
      {
        offerId: offer.id,
        coachId: coach.id,
        title: values.title,
        durationDays: values.durationDays,
        price: values.price,
        description: values.description?.trim() ? values.description.trim() : undefined,
      },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('subscriptions:page.offerMissing'))
            onClose()
            return
          }
          push(t('subscriptions:edit.updatedToast', { title: values.title }))
          onClose()
        },
      },
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t('subscriptions:edit.title', { title: offer.title })}</DialogTitle>
        <DialogDescription>{t('subscriptions:edit.description')}</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(handleUpdate)} className="grid gap-4" noValidate>
        <OfferFormFields
          register={register}
          errors={errors}
          titleId="edit-offer-title"
          durationId="edit-offer-duration"
          priceId="edit-offer-price"
          descriptionId="edit-offer-description"
        />
        <Button type="submit" disabled={!isDirty || updateOffer.isPending}>
          {updateOffer.isPending ? t('subscriptions:edit.saving') : t('subscriptions:edit.submit')}
        </Button>
      </form>
    </>
  )
}
