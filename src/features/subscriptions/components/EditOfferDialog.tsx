import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { SubscriptionOffer } from '@/data/types'
import { useCoach } from '@/features/settings/hooks/useCoach'
import {
  subscriptionOfferDefaults,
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

export function EditOfferDialog({ offer, onClose }: EditOfferDialogProps): ReactElement {
  const { data: coach } = useCoach()
  const updateOffer = useUpdateSubscriptionOffer()
  const push = useActionToastStore((s) => s.push)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SubscriptionOfferValues>({
    resolver: zodResolver(subscriptionOfferSchema),
    defaultValues: subscriptionOfferDefaults,
  })

  useEffect(() => {
    if (offer) {
      reset({
        title: offer.title,
        durationDays: offer.durationDays,
        price: offer.price,
        description: offer.description ?? '',
      })
    }
  }, [offer, reset])

  function handleClose(nextOpen: boolean): void {
    if (!nextOpen) {
      onClose()
    }
  }

  function handleUpdate(values: SubscriptionOfferValues): void {
    if (!offer || !coach) return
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
            push('This offer no longer exists')
            onClose()
            return
          }
          push(`${values.title} updated`)
          onClose()
        },
      },
    )
  }

  return (
    <Dialog open={offer !== null} onOpenChange={handleClose}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {offer?.title}</DialogTitle>
          <DialogDescription>
            Update this subscription offer. Assigned packages are not affected.
          </DialogDescription>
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
            {updateOffer.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
