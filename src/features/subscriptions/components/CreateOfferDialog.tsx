import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useCoach } from '@/hooks/useCoach'
import {
  subscriptionOfferDefaults,
  subscriptionOfferSchema,
  type SubscriptionOfferValues,
} from '@/lib/validation/subscription'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useCreateSubscriptionOffer } from '../hooks/useCreateSubscriptionOffer'
import { OfferFormFields } from './OfferFormFields'

export function CreateOfferDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { data: coach } = useCoach()
  const createOffer = useCreateSubscriptionOffer()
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

  function handleCreate(values: SubscriptionOfferValues): void {
    if (!coach) return
    createOffer.mutate(
      {
        coachId: coach.id,
        title: values.title,
        durationDays: values.durationDays,
        price: values.price,
        description: values.description?.trim() ? values.description.trim() : undefined,
      },
      {
        onSuccess: () => {
          push(t('subscriptions:create.createdToast'))
          setOpen(false)
          reset()
        },
      },
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          {t('subscriptions:create.newOffer')}
        </Button>
      </DialogTrigger>
      <DialogContent className="dialog-scroll-body">
        <DialogHeader>
          <DialogTitle>{t('subscriptions:create.title')}</DialogTitle>
          <DialogDescription>{t('subscriptions:create.description')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleCreate)} className="grid gap-4" noValidate>
          <OfferFormFields
            register={register}
            errors={errors}
            titleId="offer-title"
            durationId="offer-duration"
            priceId="offer-price"
            descriptionId="offer-description"
          />
          <Button type="submit" disabled={!isDirty || createOffer.isPending}>
            {createOffer.isPending
              ? t('subscriptions:create.creating')
              : t('subscriptions:create.submit')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
