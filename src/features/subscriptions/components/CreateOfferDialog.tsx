import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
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
import { useCoach } from '@/features/settings/hooks/useCoach'
import {
  subscriptionOfferDefaults,
  subscriptionOfferSchema,
  type SubscriptionOfferValues,
} from '@/lib/validation/subscription'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useCreateSubscriptionOffer } from '../hooks/useCreateSubscriptionOffer'
import { OfferFormFields } from './OfferFormFields'

export function CreateOfferDialog(): ReactElement {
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
          push('Subscription offer created')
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
          New offer
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New subscription offer</DialogTitle>
          <DialogDescription>
            Create a subscription plan you can assign to clients.
          </DialogDescription>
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
            {createOffer.isPending ? 'Creating…' : 'Create offer'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
