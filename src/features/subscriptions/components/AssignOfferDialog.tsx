import type { ReactElement } from 'react'
import { useState } from 'react'
import { Archive, CheckCircle2, Search } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import type { SubscriptionOffer } from '@/data/types'
import { useClients } from '@/features/clients/hooks/useClients'
import { useCoach } from '@/features/settings/hooks/useCoach'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAssignSubscriptionOffer } from '../hooks/useAssignSubscriptionOffer'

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

  const allClients = clients?.clients ?? []
  const visibleClients = includeArchived
    ? allClients
    : allClients.filter((client) => client.isActive)
  const normalizedSearch = search.trim().toLowerCase()
  const filteredClients = normalizedSearch
    ? visibleClients.filter(
        (client) =>
          client.name.toLowerCase().includes(normalizedSearch) ||
          client.email.toLowerCase().includes(normalizedSearch) ||
          client.phone.toLowerCase().includes(normalizedSearch),
      )
    : visibleClients

  function handleClose(nextOpen: boolean): void {
    if (!nextOpen) {
      setClientId('')
      setSearch('')
      setError(null)
      onClose()
    }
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
      <DialogContent className="max-h-[85vh] overflow-y-auto">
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
            <div className="grid gap-1.5">
              <Label htmlFor="assign-offer-search">Client</Label>
              <div className="relative">
                <Search
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                  aria-hidden="true"
                  strokeWidth={1.5}
                />
                <Input
                  id="assign-offer-search"
                  placeholder="Search clients"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="pl-9"
                  aria-label="Search clients"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="assign-offer-include-archived"
                  checked={includeArchived}
                  onCheckedChange={setIncludeArchived}
                />
                <Label htmlFor="assign-offer-include-archived" className="text-xs font-normal">
                  Show archived clients
                </Label>
              </div>
              <div
                role="listbox"
                aria-label="Clients"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'assign-offer-client-error' : undefined}
                className="border-input max-h-56 overflow-y-auto rounded-md border"
              >
                {filteredClients.length === 0 ? (
                  <p className="text-muted-foreground p-3 text-sm">No clients found.</p>
                ) : (
                  filteredClients.map((client) => {
                    const selected = clientId === client.id
                    return (
                      <button
                        key={client.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setClientId(client.id)
                          setError(null)
                        }}
                        className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors ${selected ? 'bg-accent text-accent-foreground hover:bg-accent' : 'hover:bg-muted'}`}
                      >
                        <span className="truncate">{client.name}</span>
                        {client.isActive ? (
                          <CheckCircle2
                            className="text-success h-4 w-4 shrink-0"
                            aria-label="Active"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <Archive
                            className="text-muted-foreground h-4 w-4 shrink-0"
                            aria-label="Archived"
                            strokeWidth={1.5}
                          />
                        )}
                      </button>
                    )
                  })
                )}
              </div>
              {error ? (
                <p id="assign-offer-client-error" role="alert" className="text-destructive text-xs">
                  {error}
                </p>
              ) : null}
            </div>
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
