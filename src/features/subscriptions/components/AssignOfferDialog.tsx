import type { ReactElement } from 'react'
import { useState } from 'react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import type { SubscriptionOffer } from '@/data/types'
import { useClients } from '@/features/clients/hooks/useClients'
import { useCoach } from '@/features/settings/hooks/useCoach'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAssignSubscriptionOffer } from '../hooks/useAssignSubscriptionOffer'
import { OfferClientPicker } from './OfferClientPicker'

const assignSchema = z.object({
  clientId: z.string().trim().min(1, 'Select a client'),
})

interface AssignOfferDialogProps {
  offer: SubscriptionOffer | null
  onClose: () => void
}

export function AssignOfferDialog({ offer, onClose }: AssignOfferDialogProps): ReactElement {
  const [clientId, setClientId] = useState('')
  const [search, setSearch] = useState('')
  const [includeArchived, setIncludeArchived] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { data: coach } = useCoach()
  const { data: clients, isPending } = useClients({
    query: '',
    status: 'all',
    page: 1,
    pageSize: Number.MAX_SAFE_INTEGER,
  })
  const assignOffer = useAssignSubscriptionOffer()
  const push = useActionToastStore((s) => s.push)

  function handleClose(nextOpen: boolean): void {
    if (!nextOpen) {
      setClientId('')
      setSearch('')
      setError(null)
      onClose()
    }
  }

  function selectClient(nextClientId: string): void {
    setClientId(nextClientId)
    setError(null)
  }

  async function handleAssign(): Promise<void> {
    const parsed = assignSchema.safeParse({ clientId })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Select a client')
      return
    }
    if (!offer || !coach) return
    setError(null)
    const result = await assignOffer.mutateAsync({
      offerId: offer.id,
      clientId: parsed.data.clientId,
      coachId: coach.id,
    })
    if (!result.success) {
      const reason = result.reason
      if (reason === 'offer_not_found') setError('Offer not found')
      else if (reason === 'client_not_found') setError('Client not found')
      else setError('Package not found')
      return
    }
    const clientName = clients?.clients.find((c) => c.id === parsed.data.clientId)?.name
    push(clientName ? `${offer.title} assigned to ${clientName}` : 'Subscription assigned')
    setClientId('')
    onClose()
  }

  return (
    <Dialog open={offer !== null} onOpenChange={handleClose}>
      <DialogContent className="dialog-scroll-body">
        <DialogHeader>
          <DialogTitle>Assign {offer?.title}</DialogTitle>
          <DialogDescription>
            Applies this offer to the selected client and renews their package.
          </DialogDescription>
        </DialogHeader>
        {isPending || !clients ? (
          <Skeleton className="h-32" />
        ) : (
          <div className="grid gap-4">
            <OfferClientPicker
              clients={clients.clients}
              selectedClientId={clientId}
              onSelect={selectClient}
              search={search}
              onSearchChange={setSearch}
              includeArchived={includeArchived}
              onIncludeArchivedChange={setIncludeArchived}
              error={error}
            />
            {offer ? (
              <p className="text-muted-foreground text-xs">
                This will set the client&apos;s package expiry to {offer.durationDays} days from now
                and reactivate the client if archived.
              </p>
            ) : null}
            <Button
              type="button"
              onClick={handleAssign}
              disabled={!clientId || assignOffer.isPending}
            >
              {assignOffer.isPending ? 'Assigning…' : 'Assign to client'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
